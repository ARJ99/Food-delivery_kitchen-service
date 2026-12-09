import { Inject, Injectable } from '@nestjs/common';
import { Data } from './app.controller';
import { ClientProxy } from '@nestjs/microservices';
import { db } from './db/db';
import { tickets } from './db/schema';

@Injectable()
export class AppService {
  constructor(
    @Inject("RIDER_SERVICE")
    private readonly riderClient: ClientProxy,
  ) { }
  async processOrder(data: Data) {
    const [ticket] = await db.insert(tickets).values({
      orderId: data.orderId,
      customerName: data.customerName,
      item: data.item,
      status: "received",
    }).returning();

    await new Promise((res) => setTimeout(res, 2000));
    console.log(`Ticket saved to kitchen DB. ID : ${ticket.id}`);

    this.riderClient.emit("order_ready",{
      orderId: ticket.id,
      customerName: ticket.customerName,
      item: ticket.item,
    });
    console.log(`Event emitted to the rider_queue: Order ready for pickup`);
  }
}
