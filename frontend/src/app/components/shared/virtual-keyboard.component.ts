import { Component, EventEmitter, Output, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-virtual-keyboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="keyboard-container" [class.visible]="isVisible" (mousedown)="$event.preventDefault()">
      <div class="keyboard-header">
        <span>لوحة مفاتيح عربية</span>
        <button class="close-btn" (click)="hide()">✕</button>
      </div>
      <div class="keys">
        <div class="row" *ngFor="let row of rows">
          <button *ngFor="let key of row" 
            (click)="onKeyPress(key)" 
            (mousedown)="$event.preventDefault()"
            [class.space]="key === 'SPACE'">
            {{ key === 'SPACE' ? 'مسافة' : key }}
          </button>
        </div>
        <div class="row actions">
           <button (click)="onBackspace()" (mousedown)="$event.preventDefault()" class="action-btn">⌫ حذف</button>
        </div>
      </div>
    </div>
  `,
  // ... styles remain same
  styles: [`
    .keyboard-container {
      position: fixed;
      bottom: -100%; /* Hidden by default */
      left: 0;
      width: 100%;
      background: #ffffff;
      box-shadow: 0 -5px 20px rgba(0,0,0,0.1);
      z-index: 1000;
      transition: bottom 0.3s ease-in-out;
      padding: 1rem;
      border-top: 3px solid #ff5722;
      direction: rtl;
    }
    .keyboard-container.visible {
      bottom: 0;
    }
    .keyboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      font-family: 'Cairo', sans-serif;
      font-weight: bold;
      color: #009688;
    }
    .close-btn {
      background: none;
      border: none;
      font-size: 1.2rem;
      cursor: pointer;
      color: #ff5722;
    }
    .keys {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 800px;
      margin: 0 auto;
    }
    .row {
      display: flex;
      justify-content: center;
      gap: 0.3rem;
    }
    button {
      background: #f5f5f5;
      border: 1px solid #ddd;
      border-radius: 5px;
      padding: 0.8rem 1rem;
      font-family: 'Cairo', sans-serif;
      font-size: 1.1rem;
      cursor: pointer;
      transition: all 0.2s;
      flex: 1;
      max-width: 50px;
    }
    button:hover {
      background: #ffecb3;
      transform: translateY(-2px);
    }
    button:active {
      background: #ffca28;
    }
    button.space {
      max-width: 300px;
      flex: 3;
    }
    .action-btn {
      background: #ffccbc;
      color: #d84315;
      max-width: 100px;
      font-weight: bold;
    }
  `]
})
export class VirtualKeyboardComponent {
  isVisible = false;
  activeInput: HTMLInputElement | HTMLTextAreaElement | null = null;

  rows = [
    ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
    ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
    ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ', 'ذ'],
    ['SPACE']
  ];

  show(input: HTMLInputElement | HTMLTextAreaElement) {
    this.activeInput = input;
    this.isVisible = true;
  }

  hide() {
    this.isVisible = false;
    this.activeInput = null;
  }

  onKeyPress(key: string) {
    if (!this.activeInput) return;

    // Ensure input keeps focus
    this.activeInput.focus();

    const start = this.activeInput.selectionStart || this.activeInput.value.length;
    const end = this.activeInput.selectionEnd || this.activeInput.value.length;
    const value = this.activeInput.value;
    const char = key === 'SPACE' ? ' ' : key;

    const newValue = value.substring(0, start) + char + value.substring(end);
    this.activeInput.value = newValue;

    // Move cursor after the inserted character
    const newPos = start + 1;
    this.activeInput.setSelectionRange(newPos, newPos);

    this.activeInput.dispatchEvent(new Event('input', { bubbles: true }));
  }

  onBackspace() {
    if (!this.activeInput) return;

    this.activeInput.focus();

    const start = this.activeInput.selectionStart || 0;
    const end = this.activeInput.selectionEnd || 0;
    const value = this.activeInput.value;

    if (start === end && start > 0) {
      this.activeInput.value = value.substring(0, start - 1) + value.substring(end);
      this.activeInput.setSelectionRange(start - 1, start - 1);
    } else if (start !== end) {
      this.activeInput.value = value.substring(0, start) + value.substring(end);
      this.activeInput.setSelectionRange(start, start);
    }

    this.activeInput.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
