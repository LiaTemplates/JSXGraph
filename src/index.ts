import * as JXG from 'jsxgraph'

// MathJax configuration, read by MathJax when it loads after this bundle.
// The boards live in a shadow DOM, which the stylesheet of the CHTML output
// (in document.head) does not reach. SVG output with a local font cache puts
// everything a formula needs into its own <svg>. The LiaScript page itself is
// rendered with KaTeX, so MathJax must not typeset the whole document.
//
// JSXGraph typesets a label only once, when its text is set; if MathJax is
// not ready then, the formula stays raw. Boards are therefore drawn only
// after mathJaxReady.
const w = window as any
let mathJaxReady: Promise<unknown> = Promise.resolve()

if (w.MathJax?.startup?.promise) {
  // MathJax is already loaded
  mathJaxReady = w.MathJax.startup.promise.catch(() => {})
} else if (!w.MathJax) {
  mathJaxReady = new Promise((resolve) => {
    w.MathJax = {
      startup: {
        typeset: false,
        ready() {
          w.MathJax.startup.defaultReady()
          w.MathJax.startup.promise.then(resolve, resolve)
        },
      },
      svg: { fontCache: 'local' },
    }
    // MathJax did not load: draw the boards without it
    setTimeout(resolve, 5000)
  })
}

// Waiting times (ms) before a board whose code hit a ReferenceError is drawn again
const RETRY_DELAYS = [100, 200, 400, 800, 1500]

// Hand-drawn looks, selected with <jsx-graph sketch="...">. Each one is the
// content of an SVG <filter>: feTurbulence makes noise, feDisplacementMap
// shakes the strokes with it, a second fine noise used as mask gives grain.
const SKETCH_STYLES: Record<string, { filter: string; background: string }> = {
  // graphite: shaky, grainy, almost grey
  pencil: {
    background: '#fdfdf8',
    filter: `
      <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="3" result="wobble"/>
      <feDisplacementMap in="SourceGraphic" in2="wobble" scale="4" xChannelSelector="R" yChannelSelector="G" result="shaky"/>
      <feColorMatrix in="shaky" type="saturate" values="0.15" result="grey"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="7" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -0.6" result="mask"/>
      <feComposite in="grey" in2="mask" operator="in"/>`,
  },
  // chalk on a blackboard: light colours, strong grain
  chalk: {
    background: '#2f4a3a',
    filter: `
      <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="11" result="wobble"/>
      <feDisplacementMap in="SourceGraphic" in2="wobble" scale="5" xChannelSelector="R" yChannelSelector="G" result="shaky"/>
      <feColorMatrix in="shaky" type="matrix" values="0.45 0 0 0 0.55  0 0.45 0 0 0.55  0 0 0.45 0 0.55  0 0 0 1 0" result="light"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5" result="grain"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3.2 0 0 0 -0.75" result="mask"/>
      <feComposite in="light" in2="mask" operator="in"/>`,
  },
  // watercolour: bleeding edges, uneven areas
  watercolor: {
    background: '#fbf7ee',
    filter: `
      <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="2" result="wobble"/>
      <feDisplacementMap in="SourceGraphic" in2="wobble" scale="9" xChannelSelector="R" yChannelSelector="G" result="bleed"/>
      <feGaussianBlur in="bleed" stdDeviation="0.9" result="soft"/>
      <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="9" result="paper"/>
      <feColorMatrix in="paper" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.2 0 0 0 0.1" result="mask"/>
      <feComposite in="soft" in2="mask" operator="in"/>`,
  },
  // felt-tip pen: shaky, but solid strokes
  felt: {
    background: '#fdfdf8',
    filter: `
      <feTurbulence type="turbulence" baseFrequency="0.02" numOctaves="2" seed="4" result="wobble"/>
      <feDisplacementMap in="SourceGraphic" in2="wobble" scale="6" xChannelSelector="R" yChannelSelector="G"/>`,
  },
}

function evalError(customIdentifier: string, code: string, err: any) {
  let line = err.lineNumber || err.line || null
  let column = err.columnNumber || err.column || null
  // Try to extract line/column from error.stack if not present
  if ((!line || !column) && err.stack) {
    const match = err.stack.match(/<anonymous>:(\d+):(\d+)/)
    if (match) {
      line = parseInt(match[1], 10)
      column = parseInt(match[2], 10)
    }
  }

  const codeLines = code.split('\n')
  let formatted = '\n--- JS Error ---\n'
  let styles: string[] = []
  let args: any[] = []
  codeLines.forEach((l, idx) => {
    const ln = idx + 1
    // Line number in gray, code in default
    formatted += '%c' + ln + ':%c ' + l + '\n'
    styles.push('color: gray; font-family: monospace;')
    styles.push('color: white; font-family: monospace;')
    if (line && ln === line) {
      // Caret and error message in red
      formatted +=
        '%c' +
        '    ' +
        ' '.repeat(column ? column - 1 : 0) +
        '^' +
        err.message +
        '\n'
      styles.push('color: red; font-weight: bold; font-family: monospace;')
    }
  })

  formatted += '--- End ---\n'
  console.error(
    '%c' + customIdentifier + ' => ' + err.message,
    'color: red; font-weight: bold;'
  )

  console.error(formatted, ...styles)
}

export class JSXGraph extends HTMLElement {
  private board: any // Will be properly typed when integrating actual JSXGraph library
  private container: HTMLDivElement

  private jessie: boolean = false
  private code_: string = ''
  private options: any

  static get observedAttributes(): string[] {
    return ['width', 'height']
  }

  constructor() {
    super()
    this.container = document.createElement('div')
  }

  connectedCallback(): void {
    this.attachShadow({ mode: 'open' })
    this.shadowRoot?.appendChild(this.container)
    this.options = this.getOptions()
    this.jessie = this.getBool('jessie') || false

    // Add event listener for double-click
    this.container.addEventListener(
      'dblclick',
      this.handleDoubleClick.bind(this)
    )

    mathJaxReady.then(() => {
      if (this.isConnected) this.initBoard()
    })
  }

  disconnectedCallback(): void {
    this.destroyBoard()
  }

  attributeChangedCallback(
    name: string,
    oldValue: string,
    newValue: string
  ): void {
    if (oldValue === newValue) return

    if (this.isConnected && this.options) {
      this.updateBoard(name, newValue)
    }
  }

  private initBoard(attempt = 0): void {
    // MathJax's SVG stylesheet (it hides the assistive MathML copy of each
    // formula, among others) sits in document.head; the shadow DOM needs its own
    if (w.MathJax?.svgStylesheet && !this.shadowRoot?.getElementById('MJX-SVG-styles')) {
      this.shadowRoot?.appendChild(w.MathJax.svgStylesheet().cloneNode(true))
    }

    this.container.style.width = '100%'
    this.container.style.aspectRatio = '10 / 6'
    this.container.style.maxHeight = '80vh'
    this.container.style.marginBottom = '1.5rem'

    this.container.className = 'jxgbox'
    const jxgbox = this.container as HTMLDivElement

    this.code_ = this.getAttribute('code') || ''

    let board = JXG.JSXGraph.initBoard(jxgbox, this.options)
    this.board = board

    const sketch = this.getString('sketch')
    if (sketch && SKETCH_STYLES[sketch]) {
      // texts as SVG, otherwise they are HTML and not filtered
      board.options.text.display = 'internal'
    }

    if (!this.code_) {
      this.code_ = this.innerText || this.innerHTML || ''
      // Replace these lines:
      this.code_ = this.code_.replace(/&lt;/g, '<')
      this.code_ = this.code_.replace(/&gt;/g, '>')
      this.code_ = this.code_.replace(/&amp;/g, '&')
      this.code_ = this.code_.replace(/&#39;/g, "'")
      this.code_ = this.code_.replace(/&quot;/g, '"')
      this.code_ = this.code_.replace('BOARDID', 'jxgbox')

      if (this.getBool('background') !== false) {
        this.container.style.backgroundColor = '#eee'
        this.container.style.borderRadius = '8px'
      }
    }

    try {
      // console.log('Evaluating JSXGraph code:', this.code_)
      if (this.jessie) {
        // every board carries its own JessieCode parser (board.jc)
        board.jc.parse(this.code_)
      } else {
        eval(this.code_)
        this.board = board
      }
    } catch (error) {
      // LiaScript defines <jsx-graph> before the course's own script: files
      // and @onload have run, so a global they define may not exist yet:
      // throw this board away and try again a little later.
      if (
        error instanceof ReferenceError &&
        attempt < RETRY_DELAYS.length &&
        this.isConnected
      ) {
        if (board !== this.board) JXG.JSXGraph.freeBoard(board)
        JXG.JSXGraph.freeBoard(this.board)
        this.board = null
        setTimeout(() => {
          if (this.isConnected && !this.board) this.initBoard(attempt + 1)
        }, RETRY_DELAYS[attempt])
        return
      }
      evalError('JSXGraph', this.code_, error)
    }

    if (sketch) this.applySketch(sketch)
  }

  /** Hand-drawn look: an SVG filter on the whole board drawing. */
  private applySketch(name: string): void {
    const style = SKETCH_STYLES[name]
    const svg = this.board?.renderer?.svgRoot
    if (!style || !svg) {
      console.warn(
        `JSXGraph: unknown sketch style "${name}", use one of: ` +
          Object.keys(SKETCH_STYLES).join(', ')
      )
      return
    }

    const id = 'jsx-sketch-' + name
    if (!this.board.renderer.defs.querySelector('#' + id)) {
      const filter = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'filter'
      )
      filter.setAttribute('id', id)
      filter.setAttribute('x', '-5%')
      filter.setAttribute('y', '-5%')
      filter.setAttribute('width', '110%')
      filter.setAttribute('height', '110%')
      filter.innerHTML = style.filter
      this.board.renderer.defs.appendChild(filter)
    }

    for (const layer of this.board.renderer.layer) {
      layer.setAttribute('filter', `url(#${id})`)
    }
    this.container.style.backgroundColor = style.background
  }

  private getOptions(): any {
    const options: any = {
      resize: {
        enabled: true,
        throttle: 0,
      },
    }

    const axis =
      this.getBool('axis') === undefined ? true : this.getBool('axis')
    const beautifulScientificTickLabels = this.getBool(
      'beautifulScientificTickLabels'
    )
    const takeFirst = this.getBool('takeFirst')
    const takeSizeFromFile = this.getBool('takeSizeFromFile')
    const registerEvents = this.getBool('registerEvents')
    const grid = this.getBool('grid')
    const ignoreLabels = this.getBool('ignoreLabels')
    const keepaspectratio = this.getBool('keepaspectratio')
    const showClearTraces = this.getBool('showClearTraces')
    const showCopyright = this.getBool('showCopyright') || false
    const showFullscreen = this.getBool('showFullscreen')
    const showInfobox = this.getBool('showInfobox')
    const showScreenshot = this.getBool('showScreenshot')
    const showNavigation = this.getBool('showNavigation')
    const showReload = this.getBool('showReload')
    const showZoom = this.getBool('showZoom')
    const zoom = this.getBool('zoom')

    const animationDelay = this.getNumber('animationDelay')
    const maxFrameRate = this.getNumber('maxFrameRate')
    const offsetX = this.getNumber('offsetX')
    const offsetY = this.getNumber('offsetY')
    const maxNameLength = this.getNumber('maxNameLength')
    const zoomX = this.getNumber('zoomX')
    const zoomY = this.getNumber('zoomY')

    const description = this.getString('description')
    const minimizeReflow = this.getString('minimizeReflow')
    const renderer = this.getString('renderer')
    const title = this.getString('title')

    const boundingBox = this.getObject('boundingbox') || [-10, 10, 10, -10]
    const maxBoundingBox = this.getObject('maxBoundingBox')
    const drag = this.getObject('drag')
    const pan = this.getObject('pan')
    const selection = this.getObject('selection')
    const fullscreen = this.getObject('fullscreen')
    const screenshot = this.getObject('screenshot')

    if (axis !== undefined) options.axis = axis
    if (beautifulScientificTickLabels !== undefined)
      options.beautifulScientificTickLabels = beautifulScientificTickLabels
    if (takeFirst !== undefined) options.takeFirst = takeFirst
    if (takeSizeFromFile !== undefined)
      options.takeSizeFromFile = takeSizeFromFile
    if (registerEvents !== undefined) options.registerEvents = registerEvents
    if (grid !== undefined) options.grid = grid
    if (ignoreLabels !== undefined) options.ignoreLabels = ignoreLabels
    if (keepaspectratio !== undefined) options.keepaspectratio = keepaspectratio
    if (showClearTraces !== undefined) options.showClearTraces = showClearTraces
    if (showCopyright !== undefined) options.showCopyright = showCopyright
    if (showFullscreen !== undefined) options.showFullscreen = showFullscreen
    if (showInfobox !== undefined) options.showInfobox = showInfobox
    if (showScreenshot !== undefined) options.showScreenshot = showScreenshot
    if (showNavigation !== undefined) options.showNavigation = showNavigation
    if (showReload !== undefined) options.showReload = showReload
    if (showZoom !== undefined) options.showZoom = showZoom
    if (zoom !== undefined) options.zoom = zoom
    if (animationDelay !== undefined) options.animationDelay = animationDelay
    if (maxFrameRate !== undefined) options.maxFrameRate = maxFrameRate
    if (offsetX !== undefined) options.offsetX = offsetX
    if (offsetY !== undefined) options.offsetY = offsetY
    if (maxNameLength !== undefined) options.maxNameLength = maxNameLength
    if (zoomX !== undefined) options.zoomX = zoomX
    if (zoomY !== undefined) options.zoomY = zoomY
    if (description !== undefined) options.description = description
    if (minimizeReflow !== undefined) options.minimizeReflow = minimizeReflow
    if (renderer !== undefined) options.renderer = renderer
    if (title !== undefined) options.title = title
    if (boundingBox !== undefined) options.boundingBox = boundingBox
    if (maxBoundingBox !== undefined) options.maxBoundingBox = maxBoundingBox
    if (drag !== undefined) options.drag = drag
    if (pan !== undefined) options.pan = pan
    if (selection !== undefined) options.selection = selection
    if (fullscreen !== undefined) options.fullscreen = fullscreen
    if (screenshot !== undefined) options.screenshot = screenshot

    return options
  }

  private updateBoard(attribute: string, value: string): void {
    // Handle attribute changes

    switch (attribute) {
      case 'description':
      case 'minimizeReflow':
      case 'renderer':
      case 'title':
        this.options[attribute] = value
        break
      default:
        try {
          this.options[attribute] = JSON.parse(value)
        } catch (e) {
          console.error(`Invalid value for ${attribute}:`, value)
        }
    }
  }

  private destroyBoard(): void {
    if (this.board) {
      // Remove the double-click event listener
      this.container.removeEventListener(
        'dblclick',
        this.handleDoubleClick.bind(this)
      )

      // Properly free the board using JSXGraph's API
      JXG.JSXGraph.freeBoard(this.board)
      this.board = null
    }
  }

  private getBool(name: string): boolean | undefined {
    const value = this.getAttribute(name)

    if (value === 'true') return true

    if (value === 'false') return false

    return undefined
  }

  private getNumber(name: string): number | undefined {
    const value = this.getAttribute(name)
    if (value === null || value === undefined) return undefined
    const num = parseFloat(value)
    return isNaN(num) ? undefined : num
  }

  private getString(name: string): string | undefined {
    const value = this.getAttribute(name)
    return value !== null && value !== undefined ? value : undefined
  }

  private getObject(name: string): any {
    const value = this.getAttribute(name)
    if (!value) return undefined

    try {
      return JSON.parse(value)
    } catch (e) {
      console.error('Invalid object format:', value)
      return undefined
    }
  }

  // Add this new method to handle double-clicks
  private handleDoubleClick(event: MouseEvent): void {
    // Create a new double-click event
    const newEvent = new MouseEvent('dblclick', {
      bubbles: true,
      cancelable: true,
      view: window,
      detail: event.detail,
      screenX: event.screenX,
      screenY: event.screenY,
      clientX: event.clientX,
      clientY: event.clientY,
      ctrlKey: event.ctrlKey,
      altKey: event.altKey,
      shiftKey: event.shiftKey,
      metaKey: event.metaKey,
      button: event.button,
      buttons: event.buttons,
    })

    // Stop the original event from propagating
    event.stopPropagation()

    // Dispatch the new event from the host element
    this.dispatchEvent(newEvent)
  }
}

// Register the web component
customElements.define('jsx-graph', JSXGraph)
