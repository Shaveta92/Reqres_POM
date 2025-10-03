// pages/authAPI.js
export class AuthAPI {
    constructor(apiContext) {
        this.apiContext = apiContext;
    }

    login(data, headers) {
        return this.apiContext.post("login", { data, headers });
    }

    register(data, headers) {
        return this.apiContext.post("register", { data, headers });
    }

    getSubscriptionStatus(headers) {
        return this.apiContext.get("clerk/subscription-status", { headers });
    }
}
