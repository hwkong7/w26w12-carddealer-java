// HTML 요소 및 상태
const cards = Array.from(document.querySelectorAll(".playing-card"));

const deck = document.getElementById("deck");
const deckTopCard = document.getElementById("deck-top-card");
const flipAllBtn = document.getElementById("flip-all-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const flipAllText = document.getElementById("flip-all-text");
const shuffleText = document.getElementById("shuffle-text");
const statusText = document.getElementById("status-text");
const cardCount = document.getElementById("card-count");
const deckCount = document.getElementById("deck-count");
const deckHint = document.getElementById("deck-hint");

let isAnimating = false;
let hasDealt = false;
let audioContext = null;
let soundEnabled = true;

try {
    soundEnabled = localStorage.getItem("cardDealerSound") !== "off";
} catch (error) {
    // 저장소 사용 불가 시 기본 설정 사용
}

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

// 공통 함수
function wait(ms) {
    return new Promise(resolve =>
        setTimeout(resolve, reducedMotion ? 0 : ms)
    );
}

function lerp(start, end, progress) {
    return start + (end - start) * progress;
}

function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
}

function getCardSlot(card) {
    return card.closest(".card-slot");
}

// 효과음 초기화
async function initAudio() {
    if (!soundEnabled) return;

    try {
        if (!audioContext) {
            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContextClass) return;

            audioContext = new AudioContextClass();
        }

        if (audioContext.state === "suspended") {
            await audioContext.resume();
        }
    } catch (error) {
        console.warn("효과음 활성화 실패", error);
    }
}

// 카드 효과음 생성
function playSound(type) {
    if (!soundEnabled || !audioContext) return;
    if (audioContext.state !== "running") return;

    const settings = {
        flip: {
            duration: 0.13,
            frequency: 1900,
            volume: 0.10
        },
        deal: {
            duration: 0.10,
            frequency: 2300,
            volume: 0.12
        },
        collect: {
            duration: 0.09,
            frequency: 1700,
            volume: 0.08
        },
        shuffle: {
            duration: 0.16,
            frequency: 1400,
            volume: 0.12
        },
        click: {
            duration: 0.04,
            frequency: 3000,
            volume: 0.06
        }
    };

    const config = settings[type] || settings.flip;

    const length = Math.floor(
        audioContext.sampleRate * config.duration
    );

    const buffer = audioContext.createBuffer(
        1, length, audioContext.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    const source = audioContext.createBufferSource();
    source.buffer = buffer;

    const filter = audioContext.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = config.frequency + Math.random() * 300;
    filter.Q.value = 0.8;

    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    gain.gain.setValueAtTime(0.001, now);

    gain.gain.linearRampToValueAtTime(
        config.volume, now + 0.008
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001, now + config.duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioContext.destination);

    source.start(now);
    source.stop(now + config.duration);

    source.onended = () => {
        source.disconnect();
        filter.disconnect();
        gain.disconnect();
    };
}

// 효과음 설정
function updateSoundButton() {
    document.getElementById("sound-on-icon")
        .classList.toggle("hidden", !soundEnabled);

    document.getElementById("sound-off-icon")
        .classList.toggle("hidden", soundEnabled);

    document.getElementById("sound-text").textContent =
        soundEnabled ? "효과음 ON" : "효과음 OFF";

    document.getElementById("sound-btn")
        .setAttribute("aria-pressed", String(soundEnabled));
}

async function toggleSound() {
    soundEnabled = !soundEnabled;

    try {
        localStorage.setItem(
            "cardDealerSound", soundEnabled ? "on" : "off"
        );
    } catch (error) {
        // 현재 페이지에서만 설정 유지
    }

    updateSoundButton();

    if (soundEnabled) {
        await initAudio();
        playSound("click");
    }
}

// 카드 상태 관리
function setAnimating(value) {
    isAnimating = value;

    deck.disabled = value;
    shuffleBtn.disabled = value;
    flipAllBtn.disabled = value || !hasDealt;

    cards.forEach(card => {
        card.disabled = value || !hasDealt;
    });
}

function setCardFace(card, flipped) {
    card.classList.toggle("flipped", flipped);
    card.setAttribute("aria-pressed", String(flipped));
}

function updateCount() {
    const count = cards.filter(card =>
        card.classList.contains("flipped")
    ).length;

    cardCount.textContent = `${count} / ${cards.length} 공개`;

    const allFlipped = hasDealt && count === cards.length;

    flipAllText.textContent =
        allFlipped ? "모두 덮기" : "모두 뒤집기";

    if (!hasDealt) {
        statusText.textContent =
            "카드 덱을 눌러 게임을 시작하세요.";
    } else if (allFlipped) {
        statusText.textContent =
            "모든 카드를 확인했어요.";
    } else {
        statusText.textContent =
            "카드를 클릭하여 앞면을 확인하세요.";
    }
}

// 개별 카드 뒤집기
async function flipCard(card) {
    if (isAnimating || !hasDealt) return;

    await initAudio();

    if (isAnimating || !hasDealt) return;

    const flipped = !card.classList.contains("flipped");

    setCardFace(card, flipped);
    playSound("flip");
    updateCount();
}

// 모두 뒤집기 / 모두 덮기
async function flipAll() {
    if (isAnimating || !hasDealt) return;

    setAnimating(true);

    try {
        await initAudio();

        const allFlipped = cards.every(card =>
            card.classList.contains("flipped")
        );

        const target = !allFlipped;

        for (const card of cards) {
            const current = card.classList.contains("flipped");

            if (current !== target) {
                setCardFace(card, target);
                playSound("flip");
                updateCount();

                await wait(110);
            }
        }

        await wait(600);

    } finally {
        setAnimating(false);
    }
}

// 이동용 카드 생성
function createFlyingCard(element) {
    const rect = element.getBoundingClientRect();
    const flyingCard = document.createElement("div");

    flyingCard.className = "flying-card card-back";
    flyingCard.setAttribute("aria-hidden", "true");
    flyingCard.innerHTML = '<span class="card-symbol">♠</span>';

    flyingCard.style.left = `${rect.left}px`;
    flyingCard.style.top = `${rect.top}px`;
    flyingCard.style.width = `${rect.width}px`;
    flyingCard.style.height = `${rect.height}px`;

    document.body.appendChild(flyingCard);

    return flyingCard;
}

// 실제 요소 좌표 기반 카드 이동
function moveCard(
    fromElement,
    toElement,
    rotation = 0,
    duration = 650,
    onArrival = () => {}
) {
    return new Promise((resolve, reject) => {
        const flyingCard = createFlyingCard(fromElement);
        const startTime = performance.now();

        function animate(currentTime) {
            try {
                const progress = reducedMotion
                    ? 1
                    : Math.min((currentTime - startTime) / duration, 1);

                const eased = easeOutCubic(progress);

                // 실제 출발점과 도착점의 위치
                const from = fromElement.getBoundingClientRect();
                const to = toElement.getBoundingClientRect();

                const width = lerp(from.width, to.width, eased);
                const height = lerp(from.height, to.height, eased);

                const fromX = from.left + from.width / 2;
                const fromY = from.top + from.height / 2;
                const toX = to.left + to.width / 2;
                const toY = to.top + to.height / 2;

                const centerX = lerp(fromX, toX, eased);
                const centerY = lerp(fromY, toY, eased);

                // 이동 중에만 곡선과 회전 적용
                const arc = Math.sin(Math.PI * progress);
                const curveX = rotation * arc * 0.6;
                const curveY = -18 * arc;

                flyingCard.style.left =
                    `${centerX - width / 2 + curveX}px`;

                flyingCard.style.top =
                    `${centerY - height / 2 + curveY}px`;

                flyingCard.style.width = `${width}px`;
                flyingCard.style.height = `${height}px`;
                flyingCard.style.transform = `rotate(${rotation * arc}deg)`;

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    // 마지막 위치를 실제 도착점과 일치
                    flyingCard.style.left = `${to.left}px`;
                    flyingCard.style.top = `${to.top}px`;
                    flyingCard.style.width = `${to.width}px`;
                    flyingCard.style.height = `${to.height}px`;
                    flyingCard.style.transform = "none";

                    onArrival();
                    flyingCard.remove();
                    resolve();
                }
            } catch (error) {
                flyingCard.remove();
                reject(error);
            }
        }

        requestAnimationFrame(animate);
    });
}

// 애니메이션 실행 후 마지막 상태 유지
function animateTo(card, transform, options) {
    const from = getComputedStyle(card).transform;

    return card.animate([
        {
            transform: from === "none"
                ? "translate(0, 0)"
                : from
        },
        { transform }
    ], {
        fill: "forwards",
        ...options
    }).finished;
}

// 덱을 반으로 나누기
async function cutDeck(left, right, gap) {
    playSound("collect");

    const moves = [];

    left.forEach((card, i) => {
        moves.push(animateTo(
            card,
            `translate(${-gap}px, ${-i * 1.2}px) rotate(-8deg)`,
            {
                duration: 280,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)"
            }
        ));
    });

    right.forEach((card, i) => {
        moves.push(animateTo(
            card,
            `translate(${gap}px, ${-i * 1.2}px) rotate(8deg)`,
            {
                duration: 280,
                delay: 40,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)"
            }
        ));
    });

    await Promise.all(moves);

    // 카드 모서리를 안쪽으로 기울이기
    const bends = [];

    left.forEach((card, i) => {
        bends.push(animateTo(
            card,
            `translate(${-gap * 0.8}px, ${-i * 1.2 - 4}px) rotate(-14deg)`,
            { duration: 140, easing: "ease-out" }
        ));
    });

    right.forEach((card, i) => {
        bends.push(animateTo(
            card,
            `translate(${gap * 0.8}px, ${-i * 1.2 - 4}px) rotate(14deg)`,
            { duration: 140, easing: "ease-out" }
        ));
    });

    await Promise.all(bends);
}

// 양쪽 카드를 번갈아 떨어뜨리는 리플 셔플
async function riffle(left, right) {
    const leftQueue = [...left];
    const rightQueue = [...right];

    const order = [];
    let fromLeft = Math.random() < 0.5;

    while (leftQueue.length || rightQueue.length) {
        const queue = fromLeft ? leftQueue : rightQueue;

        // 한 번에 1~2장씩 불규칙하게 떨어뜨리기
        const count = Math.random() < 0.7 ? 1 : 2;

        for (let k = 0; k < count && queue.length; k++) {
            order.push({
                card: queue.shift(),
                side: fromLeft ? -1 : 1
            });
        }

        if (!leftQueue.length) {
            fromLeft = false;
        } else if (!rightQueue.length) {
            fromLeft = true;
        } else {
            fromLeft = !fromLeft;
        }
    }

    const drops = order.map(({ card, side }, index) => {
        const delay = index * 45;

        setTimeout(() => {
            card.style.zIndex = 100 + index;

            if (index % 2 === 0) {
                playSound("click");
            }
        }, delay);

        const jitterX = side * (2 + Math.random() * 4);
        const jitterRotate = side * (1 + Math.random() * 3);

        return animateTo(
            card,
            `translate(${jitterX}px, ${-index * 0.9}px) rotate(${jitterRotate}deg)`,
            {
                duration: 170,
                delay,
                easing: "cubic-bezier(0.5, 0, 0.75, 0)"
            }
        );
    });

    await Promise.all(drops);

    return order.map(item => item.card);
}

// 섞인 카드를 가지런히 정리
async function squareUp(stack) {
    playSound("shuffle");

    await Promise.all(stack.map((card, index) =>
        animateTo(
            card,
            `translate(0, ${-index * 0.5}px) rotate(0deg)`,
            { duration: 220, easing: "ease-out" }
        )
    ));

    // 덱을 가볍게 두드리는 동작
    await deck.animate([
        { transform: "translateY(0)" },
        { transform: "translateY(3px)" },
        { transform: "translateY(0)" }
    ], {
        duration: 140,
        easing: "ease-in-out"
    }).finished;
}

// 전체 리플 셔플 애니메이션
async function animateShuffle() {
    if (reducedMotion) {
        playSound("shuffle");
        return;
    }

    const shuffleCards = [];
    const total = 16;

    const gap = Math.min(
        deck.offsetWidth * 0.75,
        Math.max(30, (window.innerWidth - deck.offsetWidth) / 2 - 20)
    );

    try {
        // 셔플용 카드 생성
        for (let i = 0; i < total; i++) {
            const card = document.createElement("span");

            card.className = "shuffle-card card-back";
            card.setAttribute("aria-hidden", "true");
            card.innerHTML = '<span class="card-symbol">♠</span>';
            card.style.zIndex = i + 1;
            card.style.transform = `translate(0, ${-i * 0.5}px)`;

            deck.appendChild(card);
            shuffleCards.push(card);
        }

        let stack = shuffleCards;

        // 리플 셔플 2회 반복
        for (let round = 0; round < 2; round++) {
            const cut = Math.floor(total / 2)
                + Math.round(Math.random() * 2 - 1);

            const left = stack.slice(0, cut);
            const right = stack.slice(cut);

            left.forEach((card, i) => card.style.zIndex = i + 1);
            right.forEach((card, i) => card.style.zIndex = i + 1);

            await cutDeck(left, right, gap);

            stack = await riffle(left, right);

            await squareUp(stack);
            await wait(80);
        }

    } finally {
        shuffleCards.forEach(card => card.remove());
    }
}

// 카드 배분
async function dealCards() {
    statusText.textContent = "카드를 나눠주는 중...";
    deckHint.textContent = "카드 배분 중";
    deckCount.textContent = "DECK · 52";

    cards.forEach(card => {
        card.classList.remove("ready");
        setCardFace(card, false);
    });

    const animations = [];

    for (let i = 0; i < cards.length; i++) {
        const card = cards[i];

        const from = deckTopCard;
        const to = getCardSlot(card);

        const rotation = (i - (cards.length - 1) / 2) * 12;

        const animation = moveCard(
            from, to, rotation, 650,
            () => {
                card.classList.add("ready");
                playSound("deal");
            }
        );

        animations.push(animation);

        deckCount.textContent = `DECK · ${52 - (i + 1)}`;

        await wait(170);
    }

    await Promise.all(animations);

    hasDealt = true;
    deckHint.textContent = "덱을 눌러 다시 섞기";
    shuffleText.textContent = "카드 섞기";

    updateCount();
}

// 카드 회수
async function collectCards() {
    statusText.textContent = "카드를 모으고 있어요.";
    deckHint.textContent = "카드 회수 중";

    const hasFlipped = cards.some(card =>
        card.classList.contains("flipped")
    );

    // 공개된 카드 먼저 덮기
    cards.forEach(card => setCardFace(card, false));

    if (hasFlipped) {
        playSound("flip");
        await wait(600);
    }

    cardCount.textContent = `0 / ${cards.length} 공개`;

    const animations = [];
    let collectedCount = 0;

    // 오른쪽 카드부터 회수
    for (let i = cards.length - 1; i >= 0; i--) {
        const card = cards[i];

        const from = getCardSlot(card);
        const to = deckTopCard;

        const rotation = (i - (cards.length - 1) / 2) * -12;

        const animation = moveCard(
            from, to, rotation, 550,
            () => {
                collectedCount++;

                deckCount.textContent =
                    `DECK · ${52 - cards.length + collectedCount}`;

                playSound("collect");
            }
        );

        card.classList.remove("ready");

        animations.push(animation);

        await wait(100);
    }

    await Promise.all(animations);

    hasDealt = false;
    deckCount.textContent = "DECK · 52";
}

// 서버에서 새로운 카드 요청
async function requestNewCards() {
    const url = new URL(window.location.href);

    url.searchParams.set("_deal", Date.now());

    const response = await fetch(url, {
        cache: "no-store"
    });

    if (!response.ok) {
        throw new Error("카드 요청 실패");
    }

    const html = await response.text();

    const newDocument = new DOMParser()
        .parseFromString(html, "text/html");

    const newImages = Array.from(
        newDocument.querySelectorAll(".playing-card .card-front img")
    );

    if (newImages.length !== cards.length) {
        throw new Error("카드 개수가 일치하지 않습니다.");
    }

    const imageUrls = newImages.map(img => {
        const src = img.getAttribute("src");

        if (!src) {
            throw new Error("카드 이미지 주소가 없습니다.");
        }

        return new URL(src, response.url).href;
    });

    // 새로운 카드 이미지 미리 불러오기
    await Promise.all(imageUrls.map(src =>
        new Promise((resolve, reject) => {
            const image = new Image();

            image.onload = resolve;
            image.onerror = reject;
            image.src = src;
        })
    ));

    cards.forEach((card, index) => {
        card.querySelector(".card-front img").src = imageUrls[index];
    });
}

// 카드 덱 클릭 및 전체 셔플
async function shuffleCards() {
    if (isAnimating) return;

    setAnimating(true);

    const previouslyDealt = hasDealt;

    try {
        await initAudio();

        shuffleText.textContent = "준비 중...";
        deckHint.textContent = "카드 준비 중";

        // 기존 카드 회수
        if (hasDealt) {
            await collectCards();
        }

        statusText.textContent = "카드를 섞고 있어요.";
        shuffleText.textContent = "섞는 중...";
        deckHint.textContent = "셔플 중";

        await animateShuffle();

        // 두 번째 배분부터 서버에서 새로운 카드 요청
        if (previouslyDealt) {
            await requestNewCards();
        }

        shuffleText.textContent = "나눠주는 중...";

        await dealCards();

    } catch (error) {
        console.error(error);

        // 오류 발생 시 기존 상태 복구
        hasDealt = previouslyDealt;

        cards.forEach(card => {
            card.classList.toggle("ready", previouslyDealt);
            setCardFace(card, false);
        });

        deckCount.textContent =
            `DECK · ${hasDealt ? 52 - cards.length : 52}`;

        deckHint.textContent = hasDealt
            ? "덱을 눌러 다시 섞기"
            : "클릭하여 카드 받기";

        shuffleText.textContent = hasDealt
            ? "카드 섞기"
            : "카드 받기";

        updateCount();

        statusText.textContent =
            "카드를 가져오지 못했어요. 다시 시도해 주세요.";

    } finally {
        setAnimating(false);
    }
}

// 초기 설정
updateSoundButton();
updateCount();
setAnimating(false);