import React from 'react';

interface StartScreenProps {
    highScore: number;
    onPlay: () => void;
}

const StartScreen: React.FC<StartScreenProps> = ({ highScore, onPlay }) => {
    return (
        <div
            className="absolute inset-0 flex flex-col items-center justify-center z-20"
            style={{
                background: 'linear-gradient(180deg, #87CEEB 0%, #B0E2FF 40%, #4CAF50 40%, #2E7D32 100%)',
            }}
        >
            {/* Clouds */}
            <div className="absolute top-8 left-12 opacity-90">
                <CloudShape />
            </div>
            <div className="absolute top-16 right-20 opacity-80 scale-75">
                <CloudShape />
            </div>
            <div className="absolute top-4 left-1/2 -translate-x-1/2 opacity-70 scale-90">
                <CloudShape />
            </div>

            {/* Sun */}
            <div className="absolute top-6 right-10">
                <SunShape />
            </div>

            {/* Main card */}
            <div
                className="relative flex flex-col items-center gap-6 px-10 py-8 rounded-3xl bounce-in"
                style={{
                    background: 'rgba(255,255,255,0.92)',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.18), 0 2px 0 rgba(255,255,255,0.8) inset',
                    border: '4px solid #FFD700',
                    maxWidth: 420,
                    width: '90vw',
                }}
            >
                {/* Title */}
                <div className="flex flex-col items-center gap-1">
                    <div className="text-5xl mb-1">🚴</div>
                    <h1
                        className="text-4xl font-black text-center leading-tight"
                        style={{
                            fontFamily: 'Nunito, cursive',
                            color: '#E53935',
                            textShadow: '0 3px 0 #B71C1C, 0 5px 10px rgba(0,0,0,0.15)',
                            letterSpacing: '-0.01em',
                        }}
                    >
                        Bike Race!
                    </h1>
                    <p
                        className="text-lg font-bold text-center"
                        style={{ fontFamily: 'Nunito, cursive', color: '#FF6F00' }}
                    >
                        🌟 মজার বাইক গেম! 🌟
                    </p>
                </div>

                {/* High Score */}
                {highScore > 0 && (
                    <div
                        className="flex items-center gap-2 px-5 py-2 rounded-full"
                        style={{
                            background: 'linear-gradient(135deg, #FFD700, #FFA000)',
                            boxShadow: '0 4px 0 #E65100',
                        }}
                    >
                        <span className="text-xl">🏆</span>
                        <span
                            className="text-lg font-black"
                            style={{ fontFamily: 'Nunito, cursive', color: '#4E342E' }}
                        >
                            সেরা স্কোর: {highScore}
                        </span>
                    </div>
                )}

                {/* Instructions */}
                <div
                    className="w-full rounded-2xl px-4 py-3 flex flex-col gap-2"
                    style={{ background: '#E3F2FD', border: '2px solid #90CAF9' }}
                >
                    <p
                        className="text-sm font-bold text-center"
                        style={{ fontFamily: 'Nunito, cursive', color: '#1565C0' }}
                    >
                        কীভাবে খেলবে:
                    </p>
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className="text-base">⬆️</span>
                            <span
                                className="text-sm font-bold"
                                style={{ fontFamily: 'Nunito, cursive', color: '#1976D2' }}
                            >
                                Space / ↑ চাপো অথবা স্ক্রিনে ট্যাপ করো
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-base">🚧</span>
                            <span
                                className="text-sm font-bold"
                                style={{ fontFamily: 'Nunito, cursive', color: '#1976D2' }}
                            >
                                বাধা এড়িয়ে যাও!
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-base">⏱️</span>
                            <span
                                className="text-sm font-bold"
                                style={{ fontFamily: 'Nunito, cursive', color: '#1976D2' }}
                            >
                                যত বেশি সময় টিকবে, তত বেশি পয়েন্ট!
                            </span>
                        </div>
                    </div>
                </div>

                {/* Play Button */}
                <button
                    onClick={onPlay}
                    className="game-btn w-full py-4 rounded-2xl text-2xl font-black tracking-wide"
                    style={{
                        fontFamily: 'Nunito, cursive',
                        background: 'linear-gradient(180deg, #66BB6A, #43A047)',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 6px 0 #2E7D32, 0 8px 20px rgba(0,0,0,0.2)',
                    }}
                >
                    🎮 খেলা শুরু করো!
                </button>
            </div>

            {/* Trees decoration */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-around pointer-events-none">
                {[...Array(6)].map((_, i) => (
                    <TreeShape key={i} size={i % 2 === 0 ? 'lg' : 'sm'} />
                ))}
            </div>
        </div>
    );
};

const CloudShape: React.FC = () => (
    <div className="relative" style={{ width: 100, height: 40 }}>
        <div
            style={{
                position: 'absolute',
                bottom: 0,
                left: 10,
                width: 80,
                height: 30,
                borderRadius: 20,
                background: 'white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            }}
        />
        <div
            style={{
                position: 'absolute',
                bottom: 15,
                left: 20,
                width: 40,
                height: 30,
                borderRadius: 20,
                background: 'white',
            }}
        />
        <div
            style={{
                position: 'absolute',
                bottom: 12,
                left: 45,
                width: 30,
                height: 25,
                borderRadius: 20,
                background: 'white',
            }}
        />
    </div>
);

const SunShape: React.FC = () => (
    <div
        className="float"
        style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: 'radial-gradient(circle, #FFF176, #FFD700)',
            boxShadow: '0 0 20px #FFD700, 0 0 40px rgba(255,215,0,0.4)',
        }}
    />
);

const TreeShape: React.FC<{ size: 'sm' | 'lg' }> = ({ size }) => {
    const scale = size === 'lg' ? 1 : 0.7;
    return (
        <div style={{ transform: `scale(${scale})`, transformOrigin: 'bottom center' }}>
            <div
                style={{
                    width: 0,
                    height: 0,
                    borderLeft: '20px solid transparent',
                    borderRight: '20px solid transparent',
                    borderBottom: '40px solid #2E7D32',
                    marginBottom: -5,
                }}
            />
            <div
                style={{
                    width: 0,
                    height: 0,
                    borderLeft: '28px solid transparent',
                    borderRight: '28px solid transparent',
                    borderBottom: '50px solid #388E3C',
                    marginBottom: -5,
                }}
            />
            <div
                style={{
                    width: 12,
                    height: 20,
                    background: '#5D4037',
                    margin: '0 auto',
                    borderRadius: '0 0 4px 4px',
                }}
            />
        </div>
    );
};

export default StartScreen;
