import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';

const sqs = new SQSClient({ region: process.env.AWS_REGION });
const queueUrl = process.env.SQS_QUEUE_URL;
const APPROVED = 'APPROVED';
const REJECTED = 'REJECTED';
const MANUAL_REVIEW = 'MANUAL_REVIEW';
const DEBT_TO_INCOME_RATIO_THRESHOLD = 0.35;

export const handler = async event => {
	for (const record of event.Records) {
		const { idCreditApplication, salaryBase, amount, monthlyNewLoanPayment, totalMonthlyDebtPayments } = JSON.parse(
			record.body
		);

    let result;
    const maximumMonthlyDebtPayments = salaryBase * DEBT_TO_INCOME_RATIO_THRESHOLD;
    const availableForNewLoan = maximumMonthlyDebtPayments - totalMonthlyDebtPayments;
    if (monthlyNewLoanPayment <= availableForNewLoan) {
      result = APPROVED;
      if (amount > 5 * salaryBase) {
        result = MANUAL_REVIEW;
      }
    } else {
      result = REJECTED;
    }

		const response = {
			idCreditApplication,
			result,
		};

    console.log(`Credit application ${idCreditApplication} processed with result: ${result}`);

		const command = new SendMessageCommand({
			QueueUrl: queueUrl,
			MessageBody: JSON.stringify(response),
		});

    try {
      await sqs.send(command);
    } catch (error) {
      console.error(`Error sending message to SQS about credit application ${idCreditApplication}:`, error);
    }

	}

  return { statusCode: 200 };

};
