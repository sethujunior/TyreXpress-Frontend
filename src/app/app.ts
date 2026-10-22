import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooter } from './shared/site-footer/site-footer';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteFooter],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
