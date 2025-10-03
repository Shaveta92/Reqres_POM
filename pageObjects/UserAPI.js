// pages/userAPI.js
export class UserAPI {
    constructor(apiContext) {
        this.apiContext = apiContext;
    }

    getUser(id) {
        return this.apiContext.get(`users/${id}`);
    }

    createUser(data, headers) {
        return this.apiContext.post("users", { data, headers });
    }

    updateUser(id, data, headers) {
        return this.apiContext.put(`users/${id}`,{data,headers});
    }

    deleteUser(id) {
        return this.apiContext.delete(`users/${id}`);
    }

    patchUser(id,data,header)
    {
        return this.apiContext.patch(`users/${id}`,{data,header});
    }


    getUsersWithQueryParam(params, headers) {
        return this.apiContext.get("users", { params, headers });
    }
}