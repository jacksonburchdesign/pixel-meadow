import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { useNavigate } from 'react-router-dom';

export const PhaserLobby = () => {
  const gameRef = useRef<HTMLDivElement>(null);
  const phaserGame = useRef<Phaser.Game | null>(null);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate); // Keep a mutable ref to the latest navigate function

  // Update ref when navigate changes so the Phaser scene always has the latest
  useEffect(() => {
    navigateRef.current = navigate;
  }, [navigate]);

  useEffect(() => {
    if (!gameRef.current) return;

    class LobbyScene extends Phaser.Scene {
      player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
      cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
      actionKey!: Phaser.Input.Keyboard.Key;
      promptText!: Phaser.GameObjects.Text;
      currentInteractable: string | null = null;
      
      cabinets!: Phaser.Physics.Arcade.StaticGroup;

      constructor() {
        super({ key: 'LobbyScene' });
      }

      create() {
        // Simple background text
        this.add.text(this.cameras.main.centerX, 40, 'Hometown Arcade', {
          fontSize: '32px',
          color: '#34d399',
          fontFamily: 'Inter, sans-serif'
        }).setOrigin(0.5);

        // --- Player Setup ---
        // Create a simple colored rectangle as a placeholder for the player
        const playerGraphics = this.make.graphics({ x: 0, y: 0 });
        playerGraphics.fillStyle(0x3b82f6, 1); // Blue player
        playerGraphics.fillRect(0, 0, 32, 48);
        playerGraphics.generateTexture('playerTexture', 32, 48);
        
        this.player = this.physics.add.sprite(this.cameras.main.centerX, this.cameras.main.centerY + 100, 'playerTexture');
        this.player.setCollideWorldBounds(true);

        // --- Cabinets Setup ---
        // Create a texture for the arcade cabinets
        const cabinetGraphics = this.make.graphics({ x: 0, y: 0 });
        cabinetGraphics.fillStyle(0x475569, 1); // Slate-600 cabinet
        cabinetGraphics.lineStyle(2, 0x94a3b8, 1);
        cabinetGraphics.fillRect(0, 0, 64, 80);
        cabinetGraphics.strokeRect(0, 0, 64, 80);
        cabinetGraphics.generateTexture('cabinetTexture', 64, 80);

        this.cabinets = this.physics.add.staticGroup();
        
        const games = [
          { key: 'koi-garden', title: 'Koi Garden', x: this.cameras.main.centerX - 200, y: this.cameras.main.centerY - 50, color: '#10b981' }, // Emerald
          { key: 'vine-weaver', title: 'Vine Weaver', x: this.cameras.main.centerX, y: this.cameras.main.centerY - 50, color: '#84cc16' }, // Lime
          { key: 'geode-cracker', title: 'Geode Cracker', x: this.cameras.main.centerX + 200, y: this.cameras.main.centerY - 50, color: '#a855f7' } // Purple
        ];

        games.forEach(game => {
          const cab = this.cabinets.create(game.x, game.y, 'cabinetTexture') as Phaser.Physics.Arcade.Sprite;
          cab.setData('gameKey', game.key);
          cab.setData('gameTitle', game.title);

          // Add Title Text above cabinet
          this.add.text(game.x, game.y - 60, game.title, {
            fontSize: '16px',
            color: game.color,
            fontFamily: 'Inter, sans-serif'
          }).setOrigin(0.5);
        });

        // Add collision between player and cabinets
        this.physics.add.collider(this.player, this.cabinets);

        // Interaction Prompt Text
        this.promptText = this.add.text(this.cameras.main.centerX, this.cameras.main.height - 80, '', {
          fontSize: '20px',
          color: '#ffffff',
          fontFamily: 'Inter, sans-serif',
          backgroundColor: '#00000088',
          padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setVisible(false);

        // Input Setup
        if(this.input.keyboard) {
            this.cursors = this.input.keyboard.createCursorKeys();
            this.actionKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        }
      }

      update() {
        if (!this.cursors) return;

        // Reset velocity
        this.player.setVelocity(0);
        const speed = 200;

        if (this.cursors.left.isDown) {
          this.player.setVelocityX(-speed);
        } else if (this.cursors.right.isDown) {
          this.player.setVelocityX(speed);
        }

        if (this.cursors.up.isDown) {
          this.player.setVelocityY(-speed);
        } else if (this.cursors.down.isDown) {
          this.player.setVelocityY(speed);
        }

        // Check for interactions with cabinets (overlap check using bounds since they collide)
        let isNearCabinet = false;
        
        // We use a slight expansion of player bounds to detect "near" state for interaction
        const playerBounds = this.player.getBounds();
        playerBounds.width += 20;
        playerBounds.height += 20;
        playerBounds.x -= 10;
        playerBounds.y -= 10;

        this.cabinets.getChildren().forEach((cabinetObj) => {
          const cab = cabinetObj as Phaser.Physics.Arcade.Sprite;
          if (Phaser.Geom.Intersects.RectangleToRectangle(playerBounds, cab.getBounds())) {
            isNearCabinet = true;
            this.currentInteractable = cab.getData('gameKey');
            this.promptText.setText(`Press SPACE to play ${cab.getData('gameTitle')}`);
            this.promptText.setVisible(true);
          }
        });

        if (!isNearCabinet) {
          this.currentInteractable = null;
          this.promptText.setVisible(false);
        }

        // Handle interaction action
        if (this.currentInteractable && Phaser.Input.Keyboard.JustDown(this.actionKey)) {
          console.log(`Navigating to /arcade/${this.currentInteractable}`);
          // trigger react navigation
          navigateRef.current(`/arcade/${this.currentInteractable}`);
        }
      }
    }

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      width: '100%',
      height: '100%',
      parent: gameRef.current,
      backgroundColor: '#0f172a',
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: LobbyScene
    };

    phaserGame.current = new Phaser.Game(config);

    return () => {
      phaserGame.current?.destroy(true);
    };
  }, []);

  return <div ref={gameRef} className="w-full h-full absolute inset-0 pt-16" />;
};
