import { useEffect, useRef } from 'react';
import Phaser from 'phaser';

export const PhaserLobby = () => {
  const gameRef = useRef<HTMLDivElement>(null);
  const phaserGame = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!gameRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: '100%',
      height: '100%',
      parent: gameRef.current,
      backgroundColor: '#0f172a',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 }
        }
      },
      scene: {
        preload: function() {
          // Preload character & tilemap assets placeholder
        },
        create: function() {
          // Placeholder visuals for the lobby
          this.add.text(this.cameras.main.centerX, this.cameras.main.centerY - 20, 'Welcome to the Hometown', {
            fontSize: '32px',
            color: '#34d399',
            fontFamily: 'Inter, sans-serif'
          }).setOrigin(0.5);
          
          this.add.text(this.cameras.main.centerX, this.cameras.main.centerY + 30, 'Walk your avatar to an arcade cabinet to begin a mindfulness session.', {
            fontSize: '16px',
            color: '#94a3b8',
            fontFamily: 'Inter, sans-serif'
          }).setOrigin(0.5);
        },
        update: function() {
          // Player top-down movement logic
        }
      }
    };

    phaserGame.current = new Phaser.Game(config);

    return () => {
      phaserGame.current?.destroy(true);
    };
  }, []);

  return <div ref={gameRef} className="w-full h-full absolute inset-0 pt-16" />;
};
