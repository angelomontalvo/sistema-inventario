//app.ts
import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { RouterOutlet, RouterModule } from '@angular/router';
import { AuthService } from './components/shared/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  isAuthRoute = false;

  constructor(private router: Router, private authService: AuthService) {
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.isAuthRoute = event.url === '/auth';
    });
  }
  irARuta(ruta: string) {
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([ruta]);
    });
  }
  cerrarSesion() {
    this.authService.logout();
    this.router.navigate(['/auth']);
  }
}
