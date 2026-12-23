// aHR0cHM6Ly9naXRodWIuY29tL2x1b3N0MjYvYWNhZGVtaWMtaG9tZXBhZ2U=
$(function () {
    lazyLoadOptions = {
        scrollDirection: 'vertical',
        effect: 'fadeIn',
        effectTime: 300,
        placeholder: "",
        onError: function(element) {
            console.log('[lazyload] Error loading ' + element.data('src'));
        },
        afterLoad: function(element) {
            if (element.is('img')) {
                // remove background-image style
                element.css('background-image', 'none');
                element.css('min-height', '0');
            } else if (element.is('div')) {
                // set the style to background-size: cover; 
                element.css('background-size', 'cover');
                element.css('background-position', 'center');
            }
        }
    }

    $('img.lazy, div.lazy:not(.always-load)').Lazy({visibleOnly: true, ...lazyLoadOptions});
    $('div.lazy.always-load').Lazy({visibleOnly: false, ...lazyLoadOptions});

    // Videos: load shortly before they enter the screen, play only while visible,
    // and unload once far away. Mobile devices can only hold a few at a time.
    const lazyVideos = document.querySelectorAll('video.lazy');

    // Phones and tablets (narrow screen, or touch as the main input) get the smaller
    // files. Every showcase video needs a version in assets/videos/mobile/.
    const useMobileVideos = window.matchMedia('(max-width: 767.98px), (hover: none) and (pointer: coarse)').matches;

    function videoSource(video) {
        const src = video.dataset.src.split('|')[0];
        return useMobileVideos ? src.replace('/assets/videos/', '/assets/videos/mobile/') : src;
    }

    function loadVideo(video) {
        if (video.hasAttribute('src')) return; // loading again would interrupt play()
        video.src = videoSource(video);
        video.load();
    }

    const videoLoader = new IntersectionObserver(entries => entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting) {
            loadVideo(video);
        } else if (video.hasAttribute('src')) {
            video.pause();
            video.removeAttribute('src');
            video.load(); // releases the decoder and buffers
        }
    }), { rootMargin: '300px 0px' });

    const videoPlayer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
            loadVideo(entry.target); // the two observers may fire in either order
            entry.target.play().catch(() => {}); // rejected if autoplay is blocked or loading is interrupted
        } else {
            entry.target.pause();
        }
    }), { threshold: 0.1 });

    lazyVideos.forEach(video => {
        video.autoplay = false;
        video.preload = 'auto'; // the markup's preload="none" would defer loading until play()
        videoLoader.observe(video);
        videoPlayer.observe(video);
    });

    $('[data-toggle="tooltip"]').tooltip()

    var $grid = $('.grid').masonry({
        "percentPosition": true,
        "itemSelector": ".grid-item",
        "columnWidth": ".grid-sizer"
    });
    // layout Masonry after each image loads
    $grid.imagesLoaded().progress(function () {
        $grid.masonry('layout');
    });

    $(".lazy").on("load", function () {
        $grid.masonry('layout');
    });
})
