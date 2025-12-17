import { CommonModule } from '@angular/common';
import { Component, ViewChild, HostListener } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/auth.service';
import { VirtualKeyboardComponent } from './components/shared/virtual-keyboard.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, VirtualKeyboardComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'Mawid';
  @ViewChild(VirtualKeyboardComponent) keyboard!: VirtualKeyboardComponent;

  constructor(public auth: AuthService) { }

  @HostListener('document:focusin', ['$event'])
  onFocus(event: FocusEvent) {
    const target = event.target as HTMLElement;
    // Check if element is an input or textarea and is not readonly/disabled
    if ((target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') &&
      !(target as HTMLInputElement).readOnly &&
      !(target as HTMLInputElement).disabled &&
      (target as HTMLInputElement).type !== 'file' &&
      (target as HTMLInputElement).type !== 'checkbox' &&
      (target as HTMLInputElement).type !== 'radio' &&
      (target as HTMLInputElement).type !== 'submit' &&
      (target as HTMLInputElement).type !== 'button') {

      this.keyboard.show(target as HTMLInputElement);
    }
  }

  // Optional: Hide keyboard on outside click, but careful not to hide when clicking the keyboard itself
  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    // Implementation left simple: let the user close it with X button or we can check containment
    // If we hide on click outside, we must ensure we don't hide when clicking input or keyboard
  }

  logout(): void {
    this.auth.logout();
  }
}
