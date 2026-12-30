let source; // the uploaded image, kept so Reset can undo a crop

document.getElementById("input").addEventListener("change", function(event) {
    let file = event.target.files[0];
    if (file) {
        let reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = function(event) {
            let canvas = document.createElement("canvas");
            canvas.id = "canvasImage";

            let label = document.getElementById("inputFile");
            label.innerHTML = "";
            label.appendChild(canvas);

            let ctx = canvas.getContext("2d");
            let img = new Image();
            source = img;
            img.src = event.target.result;
            img.onload = function() {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0, img.width, img.height);
            };
        };
    }
});

// On mouseover, temporarily apply default filters to the canvas
document.getElementById("orgBtn").addEventListener('mouseover', () => {
  let canvas = document.getElementById("canvasImage");
  if (canvas) {
    canvas.style.filter = `brightness(${document.getElementById("brightness").defaultValue}%) 
      contrast(${document.getElementById("contrast").defaultValue}%) 
      saturate(${document.getElementById("saturate").defaultValue}%) 
      grayscale(${document.getElementById("grayscale").defaultValue}%) 
      hue-rotate(${document.getElementById("hue").defaultValue}deg)`;
  }
});

// When the mouse leaves the "Original" button, reapply current filters
document.getElementById("orgBtn").addEventListener('mouseleave', () => applyFilters());

let filters = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  hue: 0,
  blur: 0
};

// Apply filters to the canvas using the CSS filter property
function applyFilters() {
  let canvas = document.getElementById("canvasImage");
  if (canvas) {
    canvas.style.filter = `
      brightness(${filters.brightness}%) 
      contrast(${filters.contrast}%) 
      saturate(${filters.saturate}%) 
      grayscale(${filters.grayscale}%) 
      hue-rotate(${filters.hue}deg) 
      blur(${filters.blur}px)`;
  }
}

// Update the displayed values for each filter next to the sliders
function updateValues() {
  document.getElementById("bright").textContent = filters.brightness;
  document.getElementById("cont").textContent = filters.contrast;
  document.getElementById("satur").textContent = filters.saturate;
  document.getElementById("grey").textContent = filters.grayscale;
  document.getElementById("colr").textContent = filters.hue;
  document.getElementById("blurVal").textContent = filters.blur;
}

document.querySelectorAll('input[type="range"]').forEach(slider => {
  slider.addEventListener("input", function() {
    filters[this.id] = this.value;
    applyFilters();
    updateValues();
  });

  slider.addEventListener("dblclick", function() {
    this.value = this.defaultValue;
    filters[this.id] = this.defaultValue;
    applyFilters();
    updateValues();
  });
});

// Restore default values for all filters and update sliders and canvas.
document.querySelector('button[type="reset"]').addEventListener('click', () => {
  for (let key in filters) {
    filters[key] = document.getElementById(key).defaultValue;
    document.getElementById(key).value = filters[key];
  }
  updateValues();
  applyFilters();
});