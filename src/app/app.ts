// src/app/app.ts
import { Component, OnInit, isDevMode, inject } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter } from 'rxjs/operators';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { WhatsappFloatComponent } from './shared/components/whatsapp-float/whatsapp-float.component';

declare let gtag: Function;
declare let clarity: Function;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, HeaderComponent, FooterComponent, WhatsappFloatComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class AppComponent implements OnInit {
  title = 'AvisOnline - Anuncios Clasificados';
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  ngOnInit() {
    // Inicializar Amplitude si está disponible
    const amplitudeScript = document.createElement('script');
    amplitudeScript.src = 'https://cdn.amplitude.com/script/e7f261cf3a91b26c4e229de111c1ed36.js';
    amplitudeScript.async = true;
    amplitudeScript.onload = () => {
      const win = window as any;
      if (win.amplitude && win.sessionReplay) {
        win.amplitude.add(win.sessionReplay.plugin({ sampleRate: 1 }));
        win.amplitude.init('e7f261cf3a91b26c4e229de111c1ed36', { fetchRemoteConfig: true, autocapture: true });
      }
    };
    document.head.appendChild(amplitudeScript);

    // Captura parámetros UTM si existen en URL
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const queryParams = this.activatedRoute.snapshot.queryParams;
      const utmSource = queryParams['utm_source'];
      const utmMedium = queryParams['utm_medium'];
      const utmCampaign = queryParams['utm_campaign'];

      // Guarda en localStorage para uso futuro si existen
      if (utmSource || utmMedium || utmCampaign) {
        const utmData = {
          utm_source: utmSource,
          utm_medium: utmMedium,
          utm_campaign: utmCampaign
        };
        localStorage.setItem('utm_data', JSON.stringify(utmData));
      }

      // Enviar página a Google Analytics
      if (typeof gtag === 'function') {
        gtag('config', 'G-Q186NQWYXM', {
          page_path: event.urlAfterRedirects,
          ...(utmSource && { utm_source: utmSource }),
          ...(utmMedium && { utm_medium: utmMedium }),
          ...(utmCampaign && { utm_campaign: utmCampaign })
        });
      }

      // Enviar a Clarity
      if (typeof clarity === 'function' && !isDevMode()) {
        clarity('set', 'page', event.urlAfterRedirects);
        clarity('send', 'pageview');
      }

      // Enviar evento a Amplitude si está disponible
      const win = window as any;
      if (win.amplitude && typeof win.amplitude.track === 'function') {
        win.amplitude.track('page_view', {
          url: event.urlAfterRedirects,
          utm_source: utmSource || null,
          utm_medium: utmMedium || null,
          utm_campaign: utmCampaign || null
        });
      }
    });

    // Hotjar solo en producción
    if (!isDevMode()) {
      const script = document.createElement('script');
      script.innerHTML = `(function(h,o,t,j,a,r){
        h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
        h._hjSettings={hjid:6412459,hjsv:6};
        a=o.getElementsByTagName('head')[0];
        r=o.createElement('script');r.async=1;
        r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
        a.appendChild(r);
      })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');`;
      document.head.appendChild(script);
    }
  }
}
