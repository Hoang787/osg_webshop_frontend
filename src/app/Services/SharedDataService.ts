import { Injectable } from '@angular/core';
import {BehaviorSubject, Observable, Subject} from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedDataService {

  dataSubject: any;

  setData(data: any) {
    this.dataSubject = null;
    console.log("save data", data);
    this.dataSubject = data;
  }

  getData(): any {
    console.log("get data", this.dataSubject);
    return this.dataSubject;
  }


}
