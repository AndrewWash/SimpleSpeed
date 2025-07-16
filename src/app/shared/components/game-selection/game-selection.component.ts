import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

interface GameMode {
  id: string;
  name: string;
  description: string;
  iconClass?: string;
  available: boolean;
}

@Component({
  selector: 'app-game-selection',
  templateUrl: './game-selection.component.html',
  styleUrls: ['./game-selection.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class GameSelectionComponent implements OnInit {
  @Output() gameSelected = new EventEmitter<string>();
  
  gameModes: GameMode[] = [
    {
      id: 'simple-speed',
      name: 'SimpleSpeed',
      description: 'Test your speed in identifying notes on the staff',
      iconClass: 'fa-bolt',
      available: true
    },
    {
      id: 'note-identifier',
      name: 'NoteIdentifier',
      description: 'Practice identifying notes on the grand staff',
      iconClass: 'fa-music',
      available: true
    },
    {
      id: 'interval-note-identifier',
      name: 'IntervalNoteIdentifier',
      description: 'Identify intervals between notes',
      iconClass: 'fa-arrows-alt-h',
      available: true
    },
    {
      id: 'simple-note-player',
      name: 'SimpleNotePlayer',
      description: 'Play notes and hear how they sound',
      iconClass: 'fa-play',
      available: true
    },
    {
      id: 'interval-flashcards',
      name: 'IntervalFlashcards',
      description: 'Practice recognizing intervals with flashcards',
      iconClass: 'fa-clone',
      available: true
    },
    {
      id: 'placeholder-1',
      name: 'Placeholder 1',
      description: 'Coming soon',
      iconClass: 'fa-question',
      available: false
    },
    {
      id: 'placeholder-2',
      name: 'Placeholder 2',
      description: 'Coming soon',
      iconClass: 'fa-question',
      available: false
    }
  ];

  constructor() { }

  ngOnInit(): void {
  }

  selectGame(gameId: string): void {
    const selectedGame = this.gameModes.find(game => game.id === gameId);
    if (selectedGame && selectedGame.available) {
      this.gameSelected.emit(gameId);
    }
  }
}