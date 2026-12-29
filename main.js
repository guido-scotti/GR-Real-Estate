// Variables globales para el visor de imágenes
let lightboxImages = [];
let lightboxCurrentIndex = 0;
window.isGlobalSwiping = false; // Bandera para proteger el swipe

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // LOGICA DE MENU MOBILE
    // ==========================================
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        document.querySelectorAll('#mobile-menu a').forEach(link => {
            link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
        });
    }

    // ==========================================
    // SHOWCASE PANORÁMICO EMPRENDIMIENTOS
    // ==========================================
    const empTrack = document.getElementById('emp-showcase-track');
    const empPrev = document.getElementById('emp-prev');
    const empNext = document.getElementById('emp-next');
    const empTabs = Array.from(document.querySelectorAll('.emp-tab'));

    if (empTrack && empPrev && empNext) {
        let empIndex = 0;
        const empSlides = Array.from(empTrack.children);
        const empTotal = empSlides.length;

        const updateTabs = () => {
            empTabs.forEach((tab, idx) => {
                const active = idx === empIndex;

                tab.setAttribute('aria-pressed', active ? 'true' : 'false');

                tab.classList.toggle('bg-[#1e2e4d]', active);
                tab.classList.toggle('text-white', active);
                tab.classList.toggle('shadow-sm', active);

                tab.classList.toggle('bg-slate-100', !active);
                tab.classList.toggle('text-[#1e2e4d]', !active);
                tab.classList.toggle('hover:bg-slate-200', !active);
            });
        };

        const goToSlide = async (targetIndex) => {
            empIndex = (targetIndex + empTotal) % empTotal;
            const targetImg = empSlides[empIndex]?.querySelector('img');

            if (targetImg && !targetImg.complete && targetImg.decode) {
                try {
                    await targetImg.decode();
                } catch (_) {}
            }

            empTrack.style.transform = `translate3d(-${empIndex * 100}%, 0, 0)`;
            updateTabs();

            // Precarga suave del siguiente en segundo plano
            const nextImg = empSlides[(empIndex + 1) % empTotal]?.querySelector('img');
            if (nextImg && nextImg.decode) {
                nextImg.decode().catch(() => {});
            }
        };

        empNext.addEventListener('click', () => goToSlide(empIndex + 1));
        empPrev.addEventListener('click', () => goToSlide(empIndex - 1));
        empTabs.forEach((tab, idx) => {
            tab.addEventListener('click', () => goToSlide(idx));
        });

        updateTabs();
    }

    // ==========================================
    // LOGICA DE SLIDER DE IMAGENES (HERO)
    // ==========================================
    const slider = document.getElementById('slider');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (slider && prevBtn && nextBtn) {
        let currentIndex = 0;
        const totalSlides = slider.children.length;

        const updateSlider = () => {
            slider.style.transform = `translateX(-${currentIndex * 100}%)`;
        };

        nextBtn.addEventListener('click', () => {
            currentIndex = (currentIndex + 1) % totalSlides;
            updateSlider();
        });

        prevBtn.addEventListener('click', () => {
            currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
            updateSlider();
        });
    }

    // ==========================================
    // LOGICA DE CAROUSEL DE IMAGENES (Fichas y Modales)
    // ==========================================
    const carousels = document.querySelectorAll('.carousel-container');

    carousels.forEach(carousel => {
        const track = carousel.querySelector('.carousel-track');
        if (!track) return;

        const slides = Array.from(track.children);
        const nextBtn = carousel.querySelector('.next-btn');
        const prevBtn = carousel.querySelector('.prev-btn');
        let currentIndex = 0;

        const updateCarousel = () => {
            const width = carousel.getBoundingClientRect().width;
            track.style.transform = `translateX(-${currentIndex * width}px)`;
        };

        if (nextBtn && prevBtn && slides.length > 1) {
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                currentIndex = (currentIndex + 1) % slides.length;
                updateCarousel();
            });

            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                currentIndex = (currentIndex - 1 + slides.length) % slides.length;
                updateCarousel();
            });

            window.addEventListener('resize', updateCarousel);
        }

        // Lógica táctil aplicada al CAROUSEL
        let startX = 0;

        carousel.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            window.isGlobalSwiping = false;
        }, { passive: true });

        carousel.addEventListener('touchmove', (e) => {
            const currentX = e.touches[0].clientX;
            if (Math.abs(startX - currentX) > 10) {
                window.isGlobalSwiping = true;
            }
        }, { passive: true });

        carousel.addEventListener('touchend', (e) => {
            const endX = e.changedTouches[0].clientX;
            const umbral = 40;
            const diferencia = startX - endX;

            if (Math.abs(diferencia) > umbral && slides.length > 1) {
                if (diferencia > 0) {
                    currentIndex = (currentIndex + 1) % slides.length;
                } else {
                    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
                }
                updateCarousel();
            }

            setTimeout(() => {
                window.isGlobalSwiping = false;
            }, 50);
        });

        carousel.addEventListener('click', (e) => {
            if (window.isGlobalSwiping) {
                e.stopPropagation();
                e.preventDefault();
            }
        });
    });

    // ==========================================
    // LÓGICA TÁCTIL DEL LIGHTBOX (Pantalla completa)
    // ==========================================
    const lightboxTouchArea = document.getElementById('lightbox-touch-area');

    if (lightboxTouchArea) {
        let lbStartX = 0;

        lightboxTouchArea.addEventListener('touchstart', (e) => {
            lbStartX = e.touches[0].clientX;
        }, { passive: true });

        lightboxTouchArea.addEventListener('touchend', (e) => {
            const lbEndX = e.changedTouches[0].clientX;
            const diff = lbStartX - lbEndX;

            if (Math.abs(diff) > 40 && lightboxImages.length > 1) {
                if (diff > 0) {
                    lightboxCurrentIndex = (lightboxCurrentIndex + 1) % lightboxImages.length;
                } else {
                    lightboxCurrentIndex = (lightboxCurrentIndex - 1 + lightboxImages.length) % lightboxImages.length;
                }
                actualizarImagenLightbox();
            }
        });
    }

    // ==========================================
    // EMAILJS - FORMULARIO TASACIONES
    // ==========================================
    if (typeof emailjs !== 'undefined') {
        emailjs.init('CdLb5SWx4R2_52mgO');
    }

    const formTasacion = document.getElementById('form-tasacion');

    if (formTasacion) {
        formTasacion.addEventListener('submit', function (e) {
            e.preventDefault();

            const btnSubmit = this.querySelector('button[type="submit"]');
            const textoOriginal = btnSubmit.innerHTML;

            btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
            btnSubmit.disabled = true;

            const serviceID = 'service_a9snkcm';
            const templateID = 'template_2j078qk';

            emailjs.sendForm(serviceID, templateID, this)
                .then(() => {
                    btnSubmit.innerHTML = '<i class="fas fa-check"></i> ¡Enviado con éxito!';
                    btnSubmit.classList.add('bg-green-500', 'hover:bg-green-600');
                    btnSubmit.classList.remove('bg-[#1e2e4d]', 'hover:bg-[#152036]');

                    const mensajeExito = document.createElement('div');
                    mensajeExito.id = 'mensaje-exito';
                    mensajeExito.className = 'mt-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-md text-sm text-center font-medium shadow-sm transition-opacity duration-500 opacity-0';
                    mensajeExito.innerHTML = 'Gracias por contactarte con Graciela Ramos. Recibimos tu solicitud y nos comunicaremos con vos a la brevedad.';

                    const msjPrevio = document.getElementById('mensaje-exito');
                    if (msjPrevio) msjPrevio.remove();

                    formTasacion.appendChild(mensajeExito);
                    setTimeout(() => mensajeExito.classList.remove('opacity-0'), 10);

                    this.reset();

                    setTimeout(() => {
                        btnSubmit.innerHTML = textoOriginal;
                        btnSubmit.disabled = false;
                        btnSubmit.classList.remove('bg-green-500', 'hover:bg-green-600');
                        btnSubmit.classList.add('bg-[#1e2e4d]', 'hover:bg-[#152036]');

                        mensajeExito.classList.add('opacity-0');
                        setTimeout(() => mensajeExito.remove(), 500);
                    }, 6000);
                })
                .catch((error) => {
                    console.error('Error al enviar:', error);
                    btnSubmit.innerHTML = '<i class="fas fa-times"></i> Error al enviar';
                    btnSubmit.classList.add('bg-red-500', 'hover:bg-red-600');
                    btnSubmit.classList.remove('bg-[#1e2e4d]', 'hover:bg-[#152036]');

                    setTimeout(() => {
                        btnSubmit.innerHTML = textoOriginal;
                        btnSubmit.disabled = false;
                        btnSubmit.classList.remove('bg-red-500', 'hover:bg-red-600');
                        btnSubmit.classList.add('bg-[#1e2e4d]', 'hover:bg-[#152036]');
                    }, 3000);
                });
        });
    }

});

// ==========================================
// FUNCIONES GLOBALES
// ==========================================
function abrirModal(id) {
    if (window.isGlobalSwiping) return;
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('hidden');
    setTimeout(() => {
        modal.classList.remove('opacity-0');
    }, 10);
    document.body.style.overflow = 'hidden';
}

function cerrarModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('opacity-0');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
    document.body.style.overflow = 'auto';
}

function abrirLightbox(e, imgElement) {
    if (window.isGlobalSwiping) {
        e.stopPropagation();
        e.preventDefault();
        return;
    }

    if (window.innerWidth >= 1024) return;
    e.stopPropagation();

    const track = imgElement.closest('.carousel-track');
    if (!track) return;

    const imgs = Array.from(track.querySelectorAll('img'));

    lightboxImages = imgs.map(img => img.src);
    lightboxCurrentIndex = imgs.indexOf(imgElement);

    actualizarImagenLightbox();

    const lightbox = document.getElementById('mobile-lightbox');
    if (lightbox) {
        lightbox.classList.remove('hidden');
        setTimeout(() => lightbox.classList.remove('opacity-0'), 10);
    }
}

function actualizarImagenLightbox() {
    const img = document.getElementById('lightbox-img');
    if (img && lightboxImages.length > 0) {
        img.src = lightboxImages[lightboxCurrentIndex];
    }
}

function cerrarLightbox(e) {
    if (e) e.stopPropagation();
    const lightbox = document.getElementById('mobile-lightbox');
    if (lightbox) {
        lightbox.classList.add('opacity-0');
        setTimeout(() => lightbox.classList.add('hidden'), 300);
    }
}