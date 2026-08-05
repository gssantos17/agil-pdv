const ACCESS_TOKEN = "accessToken";
const REFRESH_TOKEN = "refreshToken";

export const authStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN);
  },

  salvarTokens(
    accessToken: string,
    refreshToken: string
  ): void {
    localStorage.setItem(ACCESS_TOKEN, accessToken);
    localStorage.setItem(REFRESH_TOKEN, refreshToken);
  },

  limpar(): void {
    localStorage.removeItem(ACCESS_TOKEN);
    localStorage.removeItem(REFRESH_TOKEN);
  },
};