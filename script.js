"use strict";

const tracks = [
    { title: "Florida Boy", src: "assets/flac/Robb Bank$ - Florida Boy.flac" },
    { title: "Spiders", src: "assets/flac/System Of A Down - Spiders.flac" },
    { title: "SPIDERBLOOD", src: "assets/flac/Witchouse 40k - SPIDERBLOOD.flac" }
];

function shuffleTracks(items) {
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }

    return shuffled;
}

function initializeMusicPlayer() {
    const audio = document.getElementById("music-audio");
    const playButton = document.getElementById("toggle-play");
    const playIcon = document.getElementById("play-icon");
    const trackTitle = document.getElementById("track-title");
    const previousButton = document.getElementById("previous-track");
    const nextButton = document.getElementById("next-track");

    let playlist = shuffleTracks(tracks);
    let currentTrack = 0;

    function loadTrack() {
        audio.removeAttribute("src");
        audio.load();
        trackTitle.textContent = playlist[currentTrack].title;
    }

    function playTrack() {
        audio.src = playlist[currentTrack].src;
        const playPromise = audio.play();

        if (playPromise !== undefined) {
            playPromise.catch((error) => {
                console.error("Unable to play music:", error);
                playButton.setAttribute("aria-label", "Play music");
                playButton.setAttribute("aria-pressed", "false");
            });
        }
    }

    function advanceTrack(direction) {
        currentTrack += direction;

        if (currentTrack >= playlist.length) {
            playlist = shuffleTracks(tracks);
            currentTrack = 0;
        } else if (currentTrack < 0) {
            currentTrack = playlist.length - 1;
        }

        loadTrack();
        playTrack();
    }

    playButton.addEventListener("click", () => {
        if (audio.paused) {
            playTrack();
        } else {
            audio.pause();
        }
    });

    previousButton.addEventListener("click", () => advanceTrack(-1));
    nextButton.addEventListener("click", () => advanceTrack(1));
    audio.addEventListener("ended", () => advanceTrack(1));
    audio.addEventListener("error", () => {
        trackTitle.textContent = "Audio unavailable";
        playButton.setAttribute("aria-label", "Play music");
        playButton.setAttribute("aria-pressed", "false");
    });
    audio.addEventListener("play", () => {
        playButton.setAttribute("aria-label", "Pause music");
        playButton.setAttribute("aria-pressed", "true");
        playIcon.classList.replace("fa-play", "fa-pause");
    });
    audio.addEventListener("pause", () => {
        playButton.setAttribute("aria-label", "Play music");
        playButton.setAttribute("aria-pressed", "false");
        playIcon.classList.replace("fa-pause", "fa-play");
    });

    loadTrack();
}

function initializeLocalTime() {
    const localTime = document.getElementById("local-time");
    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        timeZoneName: "short"
    });

    function updateLocalTime() {
        const now = new Date();
        localTime.dateTime = now.toISOString();
        localTime.textContent = formatter.format(now);
    }

    updateLocalTime();
    window.setInterval(updateLocalTime, 1000);
}

function initializeCopyright() {
    const year = document.getElementById("copyright-year");
    const currentYear = new Date().getFullYear();
    year.textContent = String(currentYear);
    year.dateTime = String(currentYear);
}

function initializeTwitchEmbed() {
    const loadEmbed = () => {
        if (typeof window.Twitch === "undefined") {
            return;
        }

        new window.Twitch.Embed("twitch-embed", {
            width: "100%",
            height: "100%",
            channel: "sp1d3rblxxd",
            layout: "video-with-chat",
            theme: "dark",
            autoplay: false,
            muted: true,
            parent: [window.location.hostname]
        });
    };

    if (!("IntersectionObserver" in window)) {
        loadEmbed();
        return;
    }

    const embed = document.getElementById("twitch-embed");
    const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            loadEmbed();
        }
    }, { rootMargin: "200px" });

    observer.observe(embed);
}

initializeMusicPlayer();
initializeLocalTime();
initializeCopyright();
initializeTwitchEmbed();
