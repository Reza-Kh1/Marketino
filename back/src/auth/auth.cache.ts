export const authUserKey = (id: string) => `auth:u:${id}`;
export const AUTH_USER_TTL_SEC = 60;

// Invalidate (حیاتی): در این نقاط await this.redis.del(authUserKey(id)) بزن:

// محل	چه زمانی
// UsersService.updateUser, toggleActive, updateProfile	همیشه
// StoreService.updateStore, updateStoreStatus, createStore	برای store.ownerId (در updateStoreStatus ابتدا ownerId را بخوان)
// AuthService.resetPasswordWithCode	بعد از تغییر رمز