import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { BookingReminderTime } from '../../common/enums';

export class BookingQueue {
  constructor(
    @InjectQueue('booking-cart') private readonly bookingCartQueue: Queue,
  ) {}

  async addReminder(bookingUId: string) {
    await this.bookingCartQueue.add(
      'booking-remider',
      {
        bookingUId: bookingUId,
        time: '30-minutes',
      },
      {
        jobId: `booking-remider-${bookingUId}-${BookingReminderTime.THIRTY_MINUTES}`,
        // delay: 30 * 60 * 1000, // 30 minutes in milliseconds
        delay: 1 * 60 * 1000, // 1 minute in milliseconds for testing
        removeOnComplete: true,
      },
    );

    await this.bookingCartQueue.add(
      'booking-remider',
      {
        bookingUId: bookingUId,
        time: '6-hours',
      },
      {
        jobId: `booking-remider-${bookingUId}-${BookingReminderTime.SIX_HOURS}`,
        // delay: 6 * 60 * 60 * 1000, // 6 hours in milliseconds
        delay: 2 * 60 * 1000, // 2 minutes in milliseconds for testing
        removeOnComplete: true,
      },
    );

    await this.bookingCartQueue.add(
      'booking-remider',
      {
        bookingUId: bookingUId,
        time: '24-hours',
      },
      {
        jobId: `booking-remider-${bookingUId}-${BookingReminderTime.TWENTY_FOUR_HOURS}`,
        // delay: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
        delay: 3 * 60 * 1000, // 3 minutes in milliseconds for testing
        removeOnComplete: true,
      },
    );
    console.log(
      `Added reminders for booking ${bookingUId} at 30-minutes, 6-hours, and 24-hours`,
    );
  }

  async removeReminder(bookingUId: string) {
    for (let time of Object.values(BookingReminderTime)) {
      const jobId = `booking-remider-${bookingUId}-${time}`;
      const job = await this.bookingCartQueue.getJob(jobId);
      if (job) {
        await job.remove();
        console.log(`Removed reminders for booking ${bookingUId} at ${time}`);
      }
    }
  }
}
