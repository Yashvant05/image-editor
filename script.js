/* ===============================
   DEFAULT FILTER CONFIG
================================ */

const DEFAULT_FILTERS = {
    brightness: { value: 100, min: 0, max: 200, unit: "%" },
    contrast:   { value: 100, min: 0, max: 200, unit: "%" },
    saturation: { value: 100, min: 0, max: 200, unit: "%" },
    hueRotation:{ value: 0,   min: 0, max: 360, unit: "deg" },
    blur:       { value: 0,   min: 0, max: 20,  unit: "px" },
    grayscale:  { value: 0,   min: 0, max: 100, unit: "%" },
    sepia:      { value: 0,   min: 0, max: 100, unit: "%" },
    opacity:    { value: 100, min: 0, max: 100, unit: "%" },
    invert:     { value: 0,   min: 0, max: 100, unit: "%" },
}

/* ===============================
   UTILITIES
================================ */

function clone(obj) {
    return JSON.parse(JSON.stringify(obj))
}

/* ===============================
   STATE
================================ */

let filters = clone(DEFAULT_FILTERS)
let image = null

/* ===============================
   DOM SELECTORS
================================ */

const filtersContainer = document.querySelector(".filters")
const presetsContainer = document.querySelector(".presets")
const imageCanvas = document.querySelector("#image-canvas")
const imageInput = document.querySelector("#image-input")
const resetBtn = document.querySelector("#reset-btn")
const downloadBtn = document.querySelector("#download-btn")
const placeholder = document.querySelector(".placeholder")

const ctx = imageCanvas.getContext("2d")

/* ===============================
   FILTER UI
================================ */

function createFilterElement(name, config) {
    const wrapper = document.createElement("div")
    wrapper.className = "filter"

    const label = document.createElement("p")
    label.innerText = name

    const input = document.createElement("input")
    input.type = "range"
    input.id = name
    input.min = config.min
    input.max = config.max
    input.value = config.value

    input.addEventListener("input", () => {
        filters[name].value = Number(input.value)
        applyFilters()
    })

    wrapper.append(label, input)
    return wrapper
}

function renderFilters() {
    filtersContainer.innerHTML = ""
    Object.entries(filters).forEach(([name, config]) => {
        filtersContainer.appendChild(createFilterElement(name, config))
    })
}

renderFilters()

/* ===============================
   IMAGE LOAD
================================ */

imageInput.addEventListener("change", e => {
    const file = e.target.files[0]
    if (!file) return

    const img = new Image()
    img.src = URL.createObjectURL(file)

    img.onload = () => {
        image = img
        imageCanvas.width = img.width
        imageCanvas.height = img.height

        imageCanvas.style.display = "block"
        placeholder.style.display = "none"

        applyFilters()
    }
})

/* ===============================
   APPLY FILTERS
================================ */

function applyFilters() {
    if (!image) return

    ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height)

    ctx.filter = `
        brightness(${filters.brightness.value}%)
        contrast(${filters.contrast.value}%)
        saturate(${filters.saturation.value}%)
        hue-rotate(${filters.hueRotation.value}deg)
        blur(${filters.blur.value}px)
        grayscale(${filters.grayscale.value}%)
        sepia(${filters.sepia.value}%)
        opacity(${filters.opacity.value}%)
        invert(${filters.invert.value}%)
    `.trim()

    ctx.drawImage(image, 0, 0)
    ctx.filter = "none"
}

/* ===============================
   RESET
================================ */

resetBtn.addEventListener("click", () => {
    filters = clone(DEFAULT_FILTERS)
    renderFilters()
    applyFilters()
})

/* ===============================
   DOWNLOAD
================================ */

downloadBtn.addEventListener("click", () => {
    if (!image) return

    const link = document.createElement("a")
    link.download = "edited-image.png"
    link.href = imageCanvas.toDataURL("image/png")
    link.click()
})

/* ===============================
   PRESETS
================================ */

const presets = {
    normal: {
        brightness: 100, contrast: 100, saturation: 100, hueRotation: 0,
        blur: 0, grayscale: 0, sepia: 0, opacity: 100, invert: 0
    },
    drama: {
        brightness: 95, contrast: 140, saturation: 120, hueRotation: 0,
        blur: 0, grayscale: 0, sepia: 10, opacity: 100, invert: 0
    },
    vintage: {
        brightness: 105, contrast: 90, saturation: 80, hueRotation: -10,
        blur: 0, grayscale: 10, sepia: 40, opacity: 100, invert: 0
    },
    oldCollege: {
        brightness: 100, contrast: 110, saturation: 70, hueRotation: -15,
        blur: 0.5, grayscale: 20, sepia: 50, opacity: 100, invert: 0
    },
    noir: {
        brightness: 90, contrast: 150, saturation: 0, hueRotation: 0,
        blur: 0, grayscale: 100, sepia: 0, opacity: 100, invert: 0
    },
    cinematic: {
        brightness: 95, contrast: 130, saturation: 110, hueRotation: -8,
        blur: 0, grayscale: 0, sepia: 5, opacity: 100, invert: 0
    }
}

function applyPreset(name) {
    Object.entries(presets[name]).forEach(([key, value]) => {
        filters[key].value = value
    })
    renderFilters()
    applyFilters()
}

Object.keys(presets).forEach(name => {
    const btn = document.createElement("button")
    btn.className = "btn"
    btn.innerText = name
    btn.addEventListener("click", () => applyPreset(name))
    presetsContainer.appendChild(btn)
})