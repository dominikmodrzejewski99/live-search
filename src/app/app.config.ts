import {ApplicationConfig, importProvidersFrom, LOCALE_ID, provideBrowserGlobalErrorListeners} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import {provideHttpClient} from '@angular/common/http';
import {HttpClientInMemoryWebApiModule} from 'angular-in-memory-web-api';
import {MockData} from './shared/services/mock-data';
import {registerLocaleData} from '@angular/common';
import localePl from '@angular/common/locales/pl';

registerLocaleData(localePl);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    { provide: LOCALE_ID, useValue: 'pl' },
    // Rejestrujemy moduł i symulujemy 500ms opóźnienia sieci dla każdego zapytania
    importProvidersFrom(
      HttpClientInMemoryWebApiModule.forRoot(MockData, { delay: 500 })
    )

  ]
};
