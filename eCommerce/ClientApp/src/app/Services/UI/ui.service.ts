import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class UIService {
  constructor() {}

public async isDarkMode(): Promise<boolean> {
  const theme = localStorage.getItem("dark-theme");
  return theme === "true";
}

  public switchDarkMode(): boolean {
    const theme = localStorage.getItem("dark-theme");

    if (theme !== "true") {
      localStorage.setItem("dark-theme", "true");
      document.body.classList.add("dark");
      return true;
    } else {
      localStorage.removeItem("dark-theme");
      document.body.classList.remove("dark");
      return false;
    }
  }
}
