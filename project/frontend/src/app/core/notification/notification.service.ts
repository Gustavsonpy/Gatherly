import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { NotificationModel } from "./notification.model";
import { environment } from "../../../environments/environment";

@Injectable({ providedIn: 'root' })
export class NotificationService {
    private http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/notification`;

    getMine(): Observable<NotificationModel[]> {
        return this.http.get<NotificationModel[]>(this.apiUrl);
    }

    markAsRead(id: string): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/${id}/read`, {});
    }

    markAllAsRead(): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/read-all`, {});
    }
}
