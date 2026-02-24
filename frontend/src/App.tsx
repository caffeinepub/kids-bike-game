import React, { useState, useEffect } from 'react';
import BikeGame from './components/BikeGame';
import StartScreen from './components/StartScreen';
import { useGetHighScore, useUpdateHighScore } from './hooks/useQueries';

type GamePhase = 'start' | 'playing';

const App: React.FC = () => {
    const [gamePhase, setGamePhase] = useState<GamePhase>('start');
    const [localHighScore, setLocalHighScore] = useState(0);

    const { data: backendHighScore, isLoading: isLoadingHighScore } = useGetHighScore();
    const { mutate: updateHighScore } = useUpdateHighScore();

    // Sync backend high score to local state
    useEffect(() => {
        if (backendHighScore !== undefined) {
            const hs = Number(backendHighScore);
            if (hs > localHighScore) {
                setLocalHighScore(hs);
            }
        }
    }, [backendHighScore]);

    const handlePlay = () => {
        setGamePhase('playing');
    };

    const handleGameOver = (score: number) => {
        if (score > localHighScore) {
            setLocalHighScore(score);
            updateHighScore(score);
        }
    };

    return (
        <div
            className="min-h-screen w-full flex flex-col"
            style={{
                background: 'linear-gradient(180deg, #1565C0 0%, #1976D2 30%, #42A5F5 60%, #87CEEB 100%)',
                fontFamily: 'Nunito, cursive',
            }}
        >
            {/* Header */}
            <header
                className="w-full flex items-center justify-between px-4 py-2"
                style={{
                    background: 'rgba(0,0,0,0.2)',
                    borderBottom: '3px solid rgba(255,215,0,0.4)',
                }}
            >
                <div className="flex items-center gap-2">
                    <span className="text-2xl">🚴</span>
                    <span
                        className="text-xl font-black text-white"
                        style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}
                    >
                        Bike Race!
                    </span>
                </div>
                {!isLoadingHighScore && localHighScore > 0 && (
                    <div
                        className="flex items-center gap-1 px-3 py-1 rounded-full"
                        style={{ background: 'rgba(255,215,0,0.25)', border: '2px solid rgba(255,215,0,0.5)' }}
                    >
                        <span className="text-base">🏆</span>
                        <span
                            className="text-base font-black text-yellow-300"
                            style={{ fontFamily: 'Nunito, cursive' }}
                        >
                            {localHighScore}
                        </span>
                    </div>
                )}
            </header>

            {/* Main content */}
            <main className="flex-1 flex flex-col items-center justify-center px-2 py-4 relative">
                {gamePhase === 'start' && (
                    <StartScreen
                        highScore={localHighScore}
                        onPlay={handlePlay}
                    />
                )}

                {gamePhase === 'playing' && (
                    <BikeGame
                        highScore={localHighScore}
                        onGameOver={handleGameOver}
                    />
                )}
            </main>

            {/* Footer */}
            <footer
                className="w-full text-center py-2 text-xs font-bold"
                style={{
                    background: 'rgba(0,0,0,0.2)',
                    color: 'rgba(255,255,255,0.7)',
                    fontFamily: 'Nunito, cursive',
                }}
            >
                <span>
                    Built with{' '}
                    <span style={{ color: '#E53935' }}>❤️</span>
                    {' '}using{' '}
                    <a
                        href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname || 'kids-bike-game')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: '#FFD700', textDecoration: 'underline' }}
                    >
                        caffeine.ai
                    </a>
                    {' '}© {new Date().getFullYear()}
                </span>
            </footer>
        </div>
    );
};

export default App;
