import { Injectable } from '@angular/core';
import { LocalStorageService } from '../LocalStorage/local-storage.service';
import { Subject } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class DiscountModalService {

  isModalActive: number = 0;

  private showModalSource = new Subject<boolean>();
  showDiscountModal$ = this.showModalSource.asObservable();

  constructor(private localStorageService: LocalStorageService) { }

  async setModalState(state: number) {
    this.localStorageService.set("discount", state);
    this.isModalActive = state;
  }

  async getModalState() {
    const modalState = this.getStoredDiscount();
    this.isModalActive = modalState;
    return this.isModalActive;
  }
  async isAuthModalOpened(): Promise<boolean> {
   return this.localStorageService.get("authModal");
  }

  async openModal() {
    const authOpen = await this.isAuthModalOpened();
    
    if(authOpen !== true)
    this.showModalSource.next(true);
  }

  closeModal() {
    this.showModalSource.next(false);
  }

  private getStoredDiscount(): number {
  const raw = localStorage.getItem("discount");
  if (!raw) return 0;

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch (e) {
    console.error("Error parsing stored cart items:", e);
    return 0;
  }
}

}

