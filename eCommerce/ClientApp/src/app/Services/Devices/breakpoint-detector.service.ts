import { BreakpointObserver } from '@angular/cdk/layout';
import { Injectable } from '@angular/core';

export type BreakpointLabel = 'None' | 'Desktop' | 'Tablet' | 'Mobile';

@Injectable({
  providedIn: 'root',
})

export class BreakpointDetectorService {
  public currentBreakpoint: BreakpointLabel = 'None';
  
  constructor(private breakpointObserver: BreakpointObserver) {
    this.breakpointObserver
      .observe([
        '(min-width: 1025px)',                   // Desktop
        '(min-width: 601px) and (max-width: 1024px)', // Tablet
        '(max-width: 600px)',                    // Mobile
      ])
      .subscribe(() => this.breakpointChanged());
  }

  private breakpointChanged() {
    if (this.breakpointObserver.isMatched('(min-width: 1025px)')) {
      this.currentBreakpoint = 'Desktop';
    } else if (this.breakpointObserver.isMatched('(min-width: 601px) and (max-width: 1024px)')) {
      this.currentBreakpoint = 'Tablet';
    } else if (this.breakpointObserver.isMatched('(max-width: 600px)')) {
      this.currentBreakpoint = 'Mobile';
    } else {
      this.currentBreakpoint = 'None';
    }
  }

  public getDevice(): BreakpointLabel {
    return this.currentBreakpoint;
  }

  public isDevice(val: BreakpointLabel | string): boolean {
    return this.currentBreakpoint === val;
  }
}
