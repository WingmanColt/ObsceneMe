import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from "@angular/core";
import { LoadingBarRouterModule } from "@ngx-loading-bar/router";
import { SharedModule } from "./shared/shared.module";
import { AppRoutingModule } from "./app-routing.module";

import { AppComponent } from "./app.component";
import { ShopComponent } from "./shop/shop.component";
import { PagesComponent } from "./pages/pages.component";
import { WebApiUrls } from "./configs/webApiUrls";
import { FormsModule } from "@angular/forms";
import { httpInterceptorProviders } from "./Interceptors";
import { BrowserModule } from "@angular/platform-browser";
import { provideHttpClient, withInterceptorsFromDi, HttpBackend } from '@angular/common/http';
import { TranslateLoader, TranslateModule } from "@ngx-translate/core";
import { TranslateHttpLoader } from "./Interceptors/TranslateHttpLoader";
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

// Updated HttpLoaderFactory to accept HttpClient (recommended)
export function HttpLoaderFactory(httpBackend: HttpBackend) {
  const translationPrefixes = [
    './assets/i18n/',
    './assets/i18n/parfume/',
  ];
  return new TranslateHttpLoader(httpBackend, translationPrefixes);
}

@NgModule({
  declarations: [AppComponent, ShopComponent, PagesComponent],
  imports: [
    BrowserModule,
    SharedModule,
    FormsModule,
    LoadingBarRouterModule,
    AppRoutingModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpBackend]  // keep HttpBackend if you want interceptors bypassed
      }
    }),
    NgbModule,
  ],
  providers: [
    WebApiUrls,
    httpInterceptorProviders,
    provideHttpClient(withInterceptorsFromDi()) // ⚡ replaces deprecated HttpClientModule
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppModule {}
