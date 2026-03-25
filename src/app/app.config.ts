import {ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import {provideHttpClient} from '@angular/common/http';
import {HttpClientInMemoryWebApiModule} from 'angular-in-memory-web-api';
import {MockData} from './shared/services/mock-data';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    // Rejestrujemy moduł i symulujemy 500ms opóźnienia sieci dla każdego zapytania
    importProvidersFrom(
      HttpClientInMemoryWebApiModule.forRoot(MockData, { delay: 500 })
    )

  ]
};
