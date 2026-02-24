import React, { useEffect, useRef, useCallback, useState } from 'react';
import GameOverScreen from './GameOverScreen';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Obstacle {
    x: number;
    y: number;
    width: number;
    height: number;
    type: 'rock' | 'barrel';
    imgLoaded: boolean;
}

interface Cloud {
    x: number;
    y: number;
    speed: number;
    scale: number;
}

interface Tree {
    x: number;
    y: number;
    scale: number;
    speed: number;
}

interface GameState {
    bikeY: number;
    bikeVY: number;
    isJumping: boolean;
    obstacles: Obstacle[];
    clouds: Cloud[];
    trees: Tree[];
    score: number;
    gameOver: boolean;
    bgOffset: number;
    speed: number;
    frameCount: number;
    lastScoreTime: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 320;
const GROUND_Y = 240;
const BIKE_X = 100;
const BIKE_W = 90;
const BIKE_H = 70;
const GRAVITY = 0.55;
const JUMP_FORCE = -13;
const BASE_SPEED = 4;
const OBSTACLE_INTERVAL_MIN = 80;
const OBSTACLE_INTERVAL_MAX = 160;

// ─── Component ────────────────────────────────────────────────────────────────

interface BikeGameProps {
    highScore: number;
    onGameOver: (score: number) => void;
}

const BikeGame: React.FC<BikeGameProps> = ({ highScore, onGameOver }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const gameStateRef = useRef<GameState | null>(null);
    const animFrameRef = useRef<number>(0);
    const nextObstacleRef = useRef<number>(OBSTACLE_INTERVAL_MAX);
    const imagesRef = useRef<{
        bike: HTMLImageElement | null;
        rock: HTMLImageElement | null;
        barrel: HTMLImageElement | null;
    }>({ bike: null, rock: null, barrel: null });

    const [score, setScore] = useState(0);
    const [isGameOver, setIsGameOver] = useState(false);
    const [finalScore, setFinalScore] = useState(0);

    // ─── Image loading ────────────────────────────────────────────────────────

    useEffect(() => {
        const bikeImg = new Image();
        bikeImg.src = '/assets/generated/bike-rider.dim_200x150.png';
        bikeImg.onload = () => { imagesRef.current.bike = bikeImg; };

        const rockImg = new Image();
        rockImg.src = '/assets/generated/obstacle-rock.dim_64x64.png';
        rockImg.onload = () => { imagesRef.current.rock = rockImg; };

        const barrelImg = new Image();
        barrelImg.src = '/assets/generated/obstacle-barrel.dim_64x80.png';
        barrelImg.onload = () => { imagesRef.current.barrel = barrelImg; };
    }, []);

    // ─── Init game state ──────────────────────────────────────────────────────

    const initGameState = useCallback((): GameState => {
        const clouds: Cloud[] = Array.from({ length: 5 }, (_, i) => ({
            x: i * 180 + 50,
            y: 20 + Math.random() * 60,
            speed: 0.5 + Math.random() * 0.5,
            scale: 0.7 + Math.random() * 0.6,
        }));
        const trees: Tree[] = Array.from({ length: 6 }, (_, i) => ({
            x: i * 150 + 80,
            y: GROUND_Y - 10,
            scale: 0.6 + Math.random() * 0.5,
            speed: 2,
        }));
        return {
            bikeY: GROUND_Y - BIKE_H,
            bikeVY: 0,
            isJumping: false,
            obstacles: [],
            clouds,
            trees,
            score: 0,
            gameOver: false,
            bgOffset: 0,
            speed: BASE_SPEED,
            frameCount: 0,
            lastScoreTime: performance.now(),
        };
    }, []);

    // ─── Jump ─────────────────────────────────────────────────────────────────

    const jump = useCallback(() => {
        const gs = gameStateRef.current;
        if (!gs || gs.gameOver) return;
        if (!gs.isJumping) {
            gs.bikeVY = JUMP_FORCE;
            gs.isJumping = true;
        }
    }, []);

    // ─── Draw helpers ─────────────────────────────────────────────────────────

    const drawBackground = (ctx: CanvasRenderingContext2D, bgOffset: number) => {
        // Sky gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
        skyGrad.addColorStop(0, '#87CEEB');
        skyGrad.addColorStop(1, '#B0E2FF');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y);

        // Ground
        const groundGrad = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_HEIGHT);
        groundGrad.addColorStop(0, '#4CAF50');
        groundGrad.addColorStop(0.3, '#388E3C');
        groundGrad.addColorStop(1, '#2E7D32');
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);

        // Road
        ctx.fillStyle = '#78909C';
        ctx.fillRect(0, GROUND_Y + 10, CANVAS_WIDTH, 50);

        // Road lines
        ctx.strokeStyle = '#ECEFF1';
        ctx.lineWidth = 4;
        ctx.setLineDash([40, 30]);
        ctx.lineDashOffset = -bgOffset % 70;
        ctx.beginPath();
        ctx.moveTo(0, GROUND_Y + 35);
        ctx.lineTo(CANVAS_WIDTH, GROUND_Y + 35);
        ctx.stroke();
        ctx.setLineDash([]);

        // Road edge lines
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, GROUND_Y + 10);
        ctx.lineTo(CANVAS_WIDTH, GROUND_Y + 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, GROUND_Y + 60);
        ctx.lineTo(CANVAS_WIDTH, GROUND_Y + 60);
        ctx.stroke();
    };

    const drawCloud = (ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.shadowColor = 'rgba(0,0,0,0.08)';
        ctx.shadowBlur = 8;
        // Main body
        ctx.beginPath();
        ctx.ellipse(0, 0, 45, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        // Top bumps
        ctx.beginPath();
        ctx.ellipse(-15, -12, 22, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(15, -15, 18, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    };

    const drawTree = (ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        // Trunk
        ctx.fillStyle = '#5D4037';
        ctx.fillRect(-6, -20, 12, 20);
        // Foliage layers
        ctx.fillStyle = '#2E7D32';
        ctx.beginPath();
        ctx.moveTo(0, -80);
        ctx.lineTo(-28, -30);
        ctx.lineTo(28, -30);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#388E3C';
        ctx.beginPath();
        ctx.moveTo(0, -65);
        ctx.lineTo(-35, -15);
        ctx.lineTo(35, -15);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#43A047';
        ctx.beginPath();
        ctx.moveTo(0, -50);
        ctx.lineTo(-40, 0);
        ctx.lineTo(40, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    };

    const drawBike = (ctx: CanvasRenderingContext2D, y: number, frameCount: number) => {
        const img = imagesRef.current.bike;
        const wheelBob = Math.sin(frameCount * 0.3) * 2;

        if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, BIKE_X, y + wheelBob, BIKE_W, BIKE_H);
        } else {
            // Fallback cartoon bike
            ctx.save();
            ctx.translate(BIKE_X, y + wheelBob);

            // Body
            ctx.fillStyle = '#E53935';
            ctx.beginPath();
            ctx.roundRect(20, 20, 50, 25, 8);
            ctx.fill();

            // Wheels
            ctx.fillStyle = '#212121';
            ctx.beginPath();
            ctx.arc(20, 55, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(70, 55, 14, 0, Math.PI * 2);
            ctx.fill();

            // Wheel spokes
            ctx.strokeStyle = '#BDBDBD';
            ctx.lineWidth = 2;
            for (let i = 0; i < 4; i++) {
                const angle = (i / 4) * Math.PI * 2 + frameCount * 0.2;
                ctx.beginPath();
                ctx.moveTo(20, 55);
                ctx.lineTo(20 + Math.cos(angle) * 12, 55 + Math.sin(angle) * 12);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(70, 55);
                ctx.lineTo(70 + Math.cos(angle) * 12, 55 + Math.sin(angle) * 12);
                ctx.stroke();
            }

            // Rider
            ctx.fillStyle = '#FF6F00';
            ctx.beginPath();
            ctx.roundRect(30, 5, 30, 20, 5);
            ctx.fill();

            // Helmet
            ctx.fillStyle = '#FFD700';
            ctx.beginPath();
            ctx.arc(45, 5, 14, Math.PI, 0);
            ctx.fill();

            // Face
            ctx.fillStyle = '#FFCC80';
            ctx.beginPath();
            ctx.arc(45, 8, 8, 0, Math.PI * 2);
            ctx.fill();

            // Smile
            ctx.strokeStyle = '#E65100';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(45, 9, 4, 0.2, Math.PI - 0.2);
            ctx.stroke();

            ctx.restore();
        }
    };

    const drawObstacle = (ctx: CanvasRenderingContext2D, obs: Obstacle) => {
        const img = obs.type === 'rock' ? imagesRef.current.rock : imagesRef.current.barrel;

        if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, obs.x, obs.y, obs.width, obs.height);
        } else {
            ctx.save();
            ctx.translate(obs.x, obs.y);
            if (obs.type === 'rock') {
                // Rock fallback
                ctx.fillStyle = '#78909C';
                ctx.beginPath();
                ctx.ellipse(obs.width / 2, obs.height * 0.7, obs.width / 2, obs.height * 0.5, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#B0BEC5';
                ctx.beginPath();
                ctx.ellipse(obs.width * 0.35, obs.height * 0.45, obs.width * 0.2, obs.height * 0.15, -0.3, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Barrel fallback
                ctx.fillStyle = '#8D6E63';
                ctx.beginPath();
                ctx.roundRect(4, 0, obs.width - 8, obs.height, 6);
                ctx.fill();
                ctx.strokeStyle = '#5D4037';
                ctx.lineWidth = 3;
                [0.2, 0.5, 0.8].forEach(t => {
                    ctx.beginPath();
                    ctx.moveTo(4, obs.height * t);
                    ctx.lineTo(obs.width - 4, obs.height * t);
                    ctx.stroke();
                });
            }
            ctx.restore();
        }
    };

    const drawHUD = (ctx: CanvasRenderingContext2D, score: number, highScore: number) => {
        // Score panel
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.roundRect(CANVAS_WIDTH - 180, 10, 170, 50, 12);
        ctx.fill();

        ctx.fillStyle = '#FFD700';
        ctx.font = 'bold 14px Nunito, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`🏆 ${highScore}`, CANVAS_WIDTH - 18, 32);
        ctx.fillStyle = 'white';
        ctx.font = 'bold 20px Nunito, sans-serif';
        ctx.fillText(`⭐ ${score}`, CANVAS_WIDTH - 18, 52);
        ctx.restore();
    };

    // ─── Game loop ────────────────────────────────────────────────────────────

    const gameLoop = useCallback(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const gs = gameStateRef.current;
        if (!canvas || !ctx || !gs || gs.gameOver) return;

        gs.frameCount++;

        // Speed increase over time
        gs.speed = BASE_SPEED + Math.floor(gs.frameCount / 300) * 0.5;

        // Score: increment every second
        const now = performance.now();
        if (now - gs.lastScoreTime >= 1000) {
            gs.score += 1;
            gs.lastScoreTime = now;
            setScore(gs.score);
        }

        // Background scroll
        gs.bgOffset += gs.speed;

        // Clouds
        gs.clouds.forEach(c => {
            c.x -= c.speed;
            if (c.x < -120) {
                c.x = CANVAS_WIDTH + 60;
                c.y = 20 + Math.random() * 60;
            }
        });

        // Trees
        gs.trees.forEach(t => {
            t.x -= gs.speed * 0.6;
            if (t.x < -80) {
                t.x = CANVAS_WIDTH + 40;
                t.scale = 0.6 + Math.random() * 0.5;
            }
        });

        // Bike physics
        gs.bikeVY += GRAVITY;
        gs.bikeY += gs.bikeVY;
        const groundLevel = GROUND_Y - BIKE_H;
        if (gs.bikeY >= groundLevel) {
            gs.bikeY = groundLevel;
            gs.bikeVY = 0;
            gs.isJumping = false;
        }

        // Spawn obstacles
        nextObstacleRef.current--;
        if (nextObstacleRef.current <= 0) {
            const type = Math.random() < 0.5 ? 'rock' : 'barrel';
            const w = type === 'rock' ? 52 : 44;
            const h = type === 'rock' ? 44 : 60;
            gs.obstacles.push({
                x: CANVAS_WIDTH + 20,
                y: GROUND_Y - h + 10,
                width: w,
                height: h,
                type,
                imgLoaded: false,
            });
            nextObstacleRef.current =
                OBSTACLE_INTERVAL_MIN +
                Math.floor(Math.random() * (OBSTACLE_INTERVAL_MAX - OBSTACLE_INTERVAL_MIN));
        }

        // Move obstacles
        gs.obstacles.forEach(obs => { obs.x -= gs.speed; });
        gs.obstacles = gs.obstacles.filter(obs => obs.x > -100);

        // Collision detection
        const bikeLeft = BIKE_X + 12;
        const bikeRight = BIKE_X + BIKE_W - 12;
        const bikeTop = gs.bikeY + 10;
        const bikeBottom = gs.bikeY + BIKE_H - 5;

        for (const obs of gs.obstacles) {
            const obsLeft = obs.x + 6;
            const obsRight = obs.x + obs.width - 6;
            const obsTop = obs.y + 4;
            const obsBottom = obs.y + obs.height;

            if (
                bikeRight > obsLeft &&
                bikeLeft < obsRight &&
                bikeBottom > obsTop &&
                bikeTop < obsBottom
            ) {
                gs.gameOver = true;
                const finalSc = gs.score;
                setFinalScore(finalSc);
                setIsGameOver(true);
                onGameOver(finalSc);
                return;
            }
        }

        // ─── Draw ─────────────────────────────────────────────────────────────

        ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        drawBackground(ctx, gs.bgOffset);

        // Trees (behind bike)
        gs.trees.forEach(t => drawTree(ctx, t.x, t.y, t.scale));

        // Clouds
        gs.clouds.forEach(c => drawCloud(ctx, c.x, c.y, c.scale));

        // Obstacles
        gs.obstacles.forEach(obs => drawObstacle(ctx, obs));

        // Bike
        drawBike(ctx, gs.bikeY, gs.frameCount);

        // HUD
        drawHUD(ctx, gs.score, highScore);

        animFrameRef.current = requestAnimationFrame(gameLoop);
    }, [highScore, onGameOver]);

    // ─── Start / restart ──────────────────────────────────────────────────────

    const startGame = useCallback(() => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        gameStateRef.current = initGameState();
        nextObstacleRef.current = OBSTACLE_INTERVAL_MAX;
        setScore(0);
        setIsGameOver(false);
        setFinalScore(0);
        animFrameRef.current = requestAnimationFrame(gameLoop);
    }, [initGameState, gameLoop]);

    // ─── Input handling ───────────────────────────────────────────────────────

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                e.preventDefault();
                jump();
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [jump]);

    // ─── Mount: start game ────────────────────────────────────────────────────

    useEffect(() => {
        startGame();
        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        };
    }, [startGame]);

    const handleTap = () => {
        if (isGameOver) return;
        jump();
    };

    const handlePlayAgain = () => {
        startGame();
    };

    return (
        <div className="relative w-full flex flex-col items-center" style={{ userSelect: 'none' }}>
            {/* Score display above canvas on mobile */}
            <div
                className="flex items-center gap-4 mb-2 px-4 py-1 rounded-full"
                style={{
                    background: 'rgba(0,0,0,0.25)',
                    fontFamily: 'Nunito, cursive',
                }}
            >
                <span className="text-white font-black text-lg">⭐ {score}</span>
                <span className="text-yellow-300 font-black text-base">🏆 {highScore}</span>
            </div>

            {/* Canvas wrapper */}
            <div
                className="relative rounded-2xl overflow-hidden"
                style={{
                    boxShadow: '0 8px 40px rgba(0,0,0,0.3), 0 0 0 4px #FFD700',
                    maxWidth: CANVAS_WIDTH,
                    width: '100%',
                    cursor: 'pointer',
                }}
                onClick={handleTap}
            >
                <canvas
                    ref={canvasRef}
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    style={{ display: 'block', width: '100%', height: 'auto' }}
                    tabIndex={0}
                />

                {/* Game Over overlay */}
                {isGameOver && (
                    <GameOverScreen
                        score={finalScore}
                        highScore={highScore}
                        isNewHighScore={finalScore > 0 && finalScore >= highScore}
                        onPlayAgain={handlePlayAgain}
                    />
                )}
            </div>

            {/* Controls hint */}
            <div
                className="mt-3 flex items-center gap-3 text-sm font-bold opacity-80"
                style={{ fontFamily: 'Nunito, cursive', color: 'white' }}
            >
                <span className="px-2 py-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)' }}>
                    ⬆️ Space / ↑
                </span>
                <span>অথবা</span>
                <span className="px-2 py-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)' }}>
                    👆 ট্যাপ করো
                </span>
                <span>= লাফ দাও!</span>
            </div>
        </div>
    );
};

export default BikeGame;
