import cron from 'node-cron';

export async function processOverdueFollowUpReminders() {

}

export function startFollowUpReminderCron() {

  cron.schedule('0 * * * *', async () => {
    await processOverdueFollowUpReminders();
  });
}
