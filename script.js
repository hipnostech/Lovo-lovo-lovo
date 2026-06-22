window.requestAnimationFrame =
    window.__requestAnimationFrame ||
        window.requestAnimationFrame ||
        window.webkitRequestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        window.oRequestAnimationFrame ||
        window.msRequestAnimationFrame ||
        (function () {
            return function (callback, element) {
                var lastTime = element.__lastTime;
                if (lastTime === undefined) {
                    lastTime = 0;
                }
                var currTime = Date.now();
                var timeToCall = Math.max(1, 33 - (currTime - lastTime));
                window.setTimeout(callback, timeToCall);
                element.__lastTime = currTime + timeToCall;
            };
        })();
window.isDevice = (/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(((navigator.userAgent || navigator.vendor || window.opera)).toLowerCase()));
var loaded = false;
var init = function () {
    if (loaded) return;
    loaded = true;
    var mobile = window.isDevice;
    var koef = mobile ? 1 : 1 ;
    var canvas = document.getElementById('heart');
    var ctx = canvas.getContext('2d');
    var width = canvas.width = koef * innerWidth;
    var height = canvas.height = koef * innerHeight;
    var rand = Math.random;
    ctx.fillStyle = "rgba(0,0,0,1)";
    ctx.fillRect(0, 0, width, height);

    var heartPosition = function (rad) {
      console.log(rad)
        //return [Math.sin(rad), Math.cos(rad)];
        return [Math.pow(Math.sin(rad), 3), -(15 * Math.cos(rad) - 5 * Math.cos(2 * rad) - 2 * Math.cos(3 * rad) - Math.cos(4 * rad))];
    };
    var scaleAndTranslate = function (pos, sx, sy, dx, dy) {
        return [dx + pos[0] * sx, dy + pos[1] * sy];
    };

    window.addEventListener('resize', function () {
        width = canvas.width = koef * innerWidth;
        height = canvas.height = koef * innerHeight;
        ctx.fillStyle = "rgba(0,0,0,1)";
        ctx.fillRect(0, 0, width, height);
        for (i = 0; i < stars.length; i++) {
            stars[i].x = rand() * width;
            stars[i].y = rand() * height;
        }
    });

    var traceCount = mobile ? 20 : 60;
    var size1 = mobile  ? 100:210;
    var size2= mobile ?6 : 13;
  
    var size11 = mobile  ? 80:150;
    var size12= mobile ?3 : 9;
    var pointsOrigin = [];
    var i;
    var dr = mobile ? 0.3 : 0.1;
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), size1, size2, 0, 0));
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), size11, size12, 0, 0));
    for (i = 0; i < Math.PI * 2; i += dr) pointsOrigin.push(scaleAndTranslate(heartPosition(i), 90, 5, 0, 0));
    var heartPointsCount = pointsOrigin.length;

    var starCount = mobile ? 80 : 200;
    var stars = [];
    for (i = 0; i < starCount; i++) {
        var angle = rand() * Math.PI * 2;
        var spd = rand() * 0.3 + 0.05;
        stars.push({
            x: rand() * width,
            y: rand() * height,
            r: rand() * 1.5 + 0.3,
            hue: [120,150,170,200,260,290][~~(rand()*6)],
            sat: ~~(rand() * 40 + 60),
            phase: rand() * Math.PI * 2,
            twinkle: rand() * 0.02 + 0.005,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd
        });
    }

    var targetPoints = [];
    var pulse = function (kx, ky) {
        for (i = 0; i < pointsOrigin.length; i++) {
            targetPoints[i] = [];
            targetPoints[i][0] = kx * pointsOrigin[i][0] + width / 2;
            targetPoints[i][1] = ky * pointsOrigin[i][1] + height / 2;
        }
    };

    var e = [];
    for (i = 0; i < heartPointsCount; i++) {
        var x = rand() * width;
        var y = rand() * height;
        e[i] = {
            vx: 0,
            vy: 0,
            R: 2,
            speed: rand() + 5,
            q: ~~(rand() * heartPointsCount),
            D: 2 * (i % 2) - 1,
            force: 0.2 * rand() + 0.7,
            f: (function() { var h = [120,140,160,180,200,260,280,300][~~(rand()*8)]; return "hsla("+h+","+ ~~(50*rand()+50) +"%,"+ ~~(40*rand()+40) +"%,.4)"; })(),
            trace: []
        };
        for (var k = 0; k < traceCount; k++) e[i].trace[k] = {x: x, y: y};
    }

    var config = {
        traceK: 0.4,
        timeDelta: 0.01
    };

    var time = 0;
    var loop = function () {
        var n = -Math.cos(time);
        pulse((1 + n) * .5, (1 + n) * .5);
        time += ((Math.sin(time)) < 0 ? 9 : (n > 0.8) ? .2 : 1) * config.timeDelta;
        ctx.fillStyle = "rgba(0,0,0,.1)";
        ctx.fillRect(0, 0, width, height);
        for (i = 0; i < stars.length; i++) {
            var st = stars[i];
            st.x += st.vx;
            st.y += st.vy;
            if (st.x < 0) st.x = width;
            if (st.x > width) st.x = 0;
            if (st.y < 0) st.y = height;
            if (st.y > height) st.y = 0;
            st.phase += st.twinkle;
            var alpha = 0.4 + 0.6 * Math.abs(Math.sin(st.phase));
            ctx.beginPath();
            ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
            ctx.fillStyle = 'hsla(' + st.hue + ',' + st.sat + '%,75%,' + alpha + ')';
            ctx.fill();
        }
        for (i = e.length; i--;) {
            var u = e[i];
            var q = targetPoints[u.q];
            var dx = u.trace[0].x - q[0];
            var dy = u.trace[0].y - q[1];
            var length = Math.sqrt(dx * dx + dy * dy);
            if (10 > length) {
                if (0.95 < rand()) {
                    u.q = ~~(rand() * heartPointsCount);
                }
                else {
                    if (0.99 < rand()) {
                        u.D *= -1;
                    }
                    u.q += u.D;
                    u.q %= heartPointsCount;
                    if (0 > u.q) {
                        u.q += heartPointsCount;
                    }
                }
            }
            u.vx += -dx / length * u.speed;
            u.vy += -dy / length * u.speed;
            u.trace[0].x += u.vx;
            u.trace[0].y += u.vy;
            u.vx *= u.force;
            u.vy *= u.force;
            for (k = 0; k < u.trace.length - 1;) {
                var T = u.trace[k];
                var N = u.trace[++k];
                N.x -= config.traceK * (N.x - T.x);
                N.y -= config.traceK * (N.y - T.y);
            }
            ctx.fillStyle = u.f;
            for (k = 0; k < u.trace.length; k++) {
                ctx.fillRect(u.trace[k].x, u.trace[k].y, 1, 1);
            }
        }
     //   ctx.fillStyle = "rgba(255,255,255,1)";
      //  for (i = u.trace.length; i--;) ctx.fillRect(targetPoints[i][0], targetPoints[i][1], 2, 2);

        window.requestAnimationFrame(loop, canvas);
    };
    loop();
};

var s = document.readyState;
if (s === 'complete' || s === 'loaded' || s === 'interactive') init();
else document.addEventListener('DOMContentLoaded', init, false);

(function initAurora() {
    var ac = document.getElementById('aurora-canvas');
    ac.width = innerWidth;
    ac.height = innerHeight;
    var ctx = ac.getContext('2d');

    var bands = [
        { x: 0.15, y: 0.25, rx: 0.32, ry: 0.55, color: [0, 255, 140],  speed: 0.28, phase: 0.0 },
        { x: 0.55, y: 0.20, rx: 0.28, ry: 0.60, color: [140, 0, 255],  speed: 0.22, phase: 2.1 },
        { x: 0.80, y: 0.30, rx: 0.30, ry: 0.50, color: [0, 200, 255],  speed: 0.18, phase: 4.3 },
        { x: 0.38, y: 0.15, rx: 0.25, ry: 0.65, color: [0, 255, 200],  speed: 0.32, phase: 1.5 },
        { x: 0.68, y: 0.22, rx: 0.22, ry: 0.48, color: [180, 0, 255],  speed: 0.20, phase: 3.7 },
    ];

    var t = 0;
    function draw() {
        ctx.clearRect(0, 0, ac.width, ac.height);
        bands.forEach(function (b) {
            var cx = (b.x + 0.12 * Math.sin(t * b.speed + b.phase)) * ac.width;
            var cy = (b.y + 0.06 * Math.cos(t * b.speed * 0.6 + b.phase)) * ac.height;
            var rx = b.rx * ac.width;
            var ry = b.ry * ac.height;
            var alpha = 0.18 + 0.10 * Math.sin(t * b.speed * 1.4 + b.phase);

            ctx.save();
            ctx.transform(1, 0, 0, ry / rx, 0, cy - cy * (ry / rx));
            var grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
            grad.addColorStop(0, 'rgba(' + b.color + ',' + alpha + ')');
            grad.addColorStop(1, 'rgba(' + b.color + ',0)');
            ctx.beginPath();
            ctx.arc(cx, cy, rx, 0, Math.PI * 2);
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.restore();
        });
        t += 0.008;
        requestAnimationFrame(draw);
    }
    draw();

    window.addEventListener('resize', function () {
        ac.width = innerWidth;
        ac.height = innerHeight;
    });
})();

var ytPlayer;
var ytReady = false;

window.onYouTubeIframeAPIReady = function () {
    ytPlayer = new YT.Player('yt-player', {
        videoId: 'LRHgFClcz1s',
        playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: 'LRHgFClcz1s', rel: 0 },
        events: {
            onReady: function () { ytReady = true; }
        }
    });
};

document.addEventListener('DOMContentLoaded', function () {
    var tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);

    var btn = document.getElementById('music-btn');
    btn.addEventListener('click', function () {
        if (!ytReady) return;
        if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
            ytPlayer.pauseVideo();
            btn.classList.remove('playing');
            btn.textContent = '♫';
        } else {
            ytPlayer.playVideo();
            btn.classList.add('playing');
            btn.textContent = '♪';
        }
    });
});

