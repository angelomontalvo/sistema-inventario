//components/auth

//auth.component.ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../shared/auth.service';
import { Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { AfterViewInit } from '@angular/core';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, HttpClientModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.css']
})
export class AuthComponent {
  email: string = '';
  password: string = '';
  mensaje: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onLogin() {
    this.authService.login({ email: this.email, password: this.password })
      .subscribe({
        next: (res) => {
          this.mensaje = res.message;

          if (res.token) {
            // Guardar token y redirigir
            localStorage.setItem('token', res.token);
            this.router.navigate(['/products']);
          }
        },
        error: () => {
          this.mensaje = 'Credenciales inválidas';
        }
      });
  }
}

