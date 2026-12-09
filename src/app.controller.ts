import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { EventPattern, Payload } from '@nestjs/microservices';


export class Data{
  orderId:string;
  customerName:string;
  item:string;
  quantity:number;
}

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @EventPattern("order_created")
  async handleOrderCreated(@Payload() data:Data){
    console.log("Kitchen received order: "+ data.orderId);

    await this.appService.processOrder(data)
  }
}
