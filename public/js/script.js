(function () {
  "use strict";

  // =========================
  // BOOTSTRAP FORM VALIDATION
  // =========================
  const forms = document.querySelectorAll(".needs-validation");

  Array.prototype.slice.call(forms).forEach(function (form) {
    form.addEventListener(
      "submit",
      function (event) {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add("was-validated");
      },
      false,
    );
  });

  // =========================
  // TAX TOGGLE
  // =========================
  const taxSwitch = document.getElementById("flexSwitchCheckDefault");

  if (taxSwitch) {
    const updatePrices = function () {
      const priceElements = document.querySelectorAll(".listing-price");

      priceElements.forEach(function (priceElement) {
        const basePrice = Number(priceElement.dataset.basePrice);
        if (isNaN(basePrice)) {
          return;
        }

        const taxInfo = priceElement.parentElement.querySelector(".tax-info");

        if (taxSwitch.checked) {
          const totalPrice = Math.round(basePrice * 1.18);
          priceElement.innerHTML = `&#8377;${totalPrice.toLocaleString("en-IN")} <span class="listing-price-unit">/ night</span>`;
          if (taxInfo) {
            taxInfo.style.display = "inline";
          }
        } else {
          priceElement.innerHTML = `&#8377;${basePrice.toLocaleString("en-IN")} <span class="listing-price-unit">/ night</span>`;
          if (taxInfo) {
            taxInfo.style.display = "none";
          }
        }
      });
    };

    taxSwitch.addEventListener("change", updatePrices);
  }

  // =========================
  // LIVE IMAGE PREVIEW (NEW / EDIT FORMS)
  // =========================
  const imageInput = document.getElementById("image");
  const previewContainer = document.getElementById("imagePreviewWrap");
  const previewImg = document.getElementById("imagePreviewImg");

  if (imageInput && previewContainer && previewImg) {
    imageInput.addEventListener("change", function (event) {
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function (e) {
        previewImg.src = e.target.result;
        previewContainer.classList.remove("d-none");
      };
      reader.readAsDataURL(file);
    });
  }
})();
