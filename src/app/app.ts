import { Component } from '@angular/core';
import {LiveSearch} from './components/live-search/live-search';

@Component({
  selector: 'app-root',
  imports: [
    LiveSearch
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
}
