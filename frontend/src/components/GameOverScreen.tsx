import React from 'react';

interface GameOverScreenProps {
    score: number;
    highScore: number;
    isNewHighScore: boolean;
    onPlayAgain: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({
    score,
    highScore,
    isNewHighScore,
    onPlayAgain,
}) => {
    return (
        <div
            className="absolute inset-0 flex flex-col items-center justify-center z-20"
            style={{
                background: 'rgba(0,0,0,0.55)',
                backdropFilter: 'blur(4px)',
            }}
            onClick={onPlayAgain}
        >
            <div
                className="flex flex-col items-center gap-5 px-10 py-8 rounded-3xl bounce-in"
                style={{
                    background: 'rgba(255,255,255,0.97)',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.3)',
                    border: '4px solid #E53935',
                    maxWidth: 380,
                    width: '88vw',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Crash emoji */}
                <div className="text-6xl wiggle">💥</div>

                <h2
                    className="text-4xl font-black text-center"
                    style={{
                        fontFamily: 'Nunito, cursive',
                        color: '#E53935',
                        textShadow: '0 3px 0 #B71C1C',
                    }}
                >
                    গেম ওভার!
                </h2>

                {/* New High Score Banner */}
                {isNewHighScore && (
                    <div
                        className="flex items-center gap-2 px-5 py-2 rounded-full"
                        style={{
                            background: 'linear-gradient(135deg, #FFD700, #FF6F00)',
                            boxShadow: '0 4px 0 #E65100',
                            animation: 'bounceIn 0.5s ease',
                        }}
                    >
                        <span className="text-xl star-spin">⭐</span>
                        <span
                            className="text-lg font-black"
                            style={{ fontFamily: 'Nunito, cursive', color: 'white' }}
                        >
                            নতুন রেকর্ড! 🎉
                        </span>
                        <span className="text-xl star-spin">⭐</span>
                    </div>
                )}

                {/* Score display */}
                <div className="flex flex-col items-center gap-3 w-full">
                    <div
                        className="w-full flex items-center justify-between px-5 py-3 rounded-2xl"
                        style={{
                            background: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)',
                            border: '2px solid #90CAF9',
                        }}
                    >
                        <span
                            className="text-lg font-bold"
                            style={{ fontFamily: 'Nunito, cursive', color: '#1565C0' }}
                        >
                            🎯 তোমার স্কোর
                        </span>
                        <span
                            className="text-3xl font-black"
                            style={{ fontFamily: 'Nunito, cursive', color: '#1565C0' }}
                        >
                            {score}
                        </span>
                    </div>

                    <div
                        className="w-full flex items-center justify-between px-5 py-3 rounded-2xl"
                        style={{
                            background: 'linear-gradient(135deg, #FFF8E1, #FFE082)',
                            border: '2px solid #FFD54F',
                        }}
                    >
                        <span
                            className="text-lg font-bold"
                            style={{ fontFamily: 'Nunito, cursive', color: '#E65100' }}
                        >
                            🏆 সেরা স্কোর
                        </span>
                        <span
                            className="text-3xl font-black"
                            style={{ fontFamily: 'Nunito, cursive', color: '#E65100' }}
                        >
                            {highScore}
                        </span>
                    </div>
                </div>

                {/* Play Again Button */}
                <button
                    onClick={onPlayAgain}
                    className="game-btn w-full py-4 rounded-2xl text-2xl font-black"
                    style={{
                        fontFamily: 'Nunito, cursive',
                        background: 'linear-gradient(180deg, #42A5F5, #1976D2)',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 6px 0 #0D47A1, 0 8px 20px rgba(0,0,0,0.2)',
                    }}
                >
                    🔄 আবার খেলো!
                </button>

                <p
                    className="text-sm font-bold opacity-60 text-center"
                    style={{ fontFamily: 'Nunito, cursive', color: '#555' }}
                >
                    Space / ↑ চাপো অথবা ট্যাপ করো
                </p>
            </div>
        </div>
    );
};

export default GameOverScreen;
