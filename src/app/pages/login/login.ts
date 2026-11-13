import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email = '';
  password = '';
  rememberMe = false;
  errorMessage = '';

  constructor(
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
  ) {}

  login() {
    this.errorMessage = '';

    const loginRequest = {
      email: this.email,
      password: this.password,
    };

    this.http.post<any>('http://localhost:8080/users/login', loginRequest).subscribe({
      next: (user) => {
        this.authService.setCredentials(this.email, this.password);

        localStorage.setItem('user', JSON.stringify(user));

        if (user.role === 'CUSTOMER') {
          this.router.navigate(['/customer-dashboard']);
        } else if (user.role === 'ADMIN') {
          this.router.navigate(['/admin-dashboard']);
        }
      },
      error: (error) => {
        console.error('Login failed:', error);
        this.errorMessage = 'Invalid email or password.';
      },
    });
  }
}
