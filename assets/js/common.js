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

    // created before the play observer, so that a video has its source before play() is called
    const videoLoader = new IntersectionObserver(entries => entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting && !video.hasAttribute('src')) {
            video.src = video.dataset.src.split('|')[0];
            video.load();
        } else if (!entry.isIntersecting && video.hasAttribute('src')) {
            video.pause();
            video.removeAttribute('src');
            video.load(); // releases the decoder and buffers
        }
    }), { rootMargin: '300px 0px' });

    const videoPlayer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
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
