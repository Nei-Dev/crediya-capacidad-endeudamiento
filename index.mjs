import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';

const sqs = new SQSClient({ region: process.env.AWS_REGION });
const queueUrl = process.env.SQS_QUEUE_URL;
const APPROVED = 'APPROVED';
const REJECTED = 'REJECTED';

export const handler = async event => {
	for (const record of event.Records) {
		const { idCreditApplication, totalIncome, monthlyNewLoanPayment, totalMonthlyDebtPayments } = JSON.parse(
			record.body
		);

		const response = {
			idCreditApplication,
			result: APPROVED,
		};
		const command = new SendMessageCommand({
			QueueUrl: queueUrl,
			MessageBody: JSON.stringify(response),
		});
	}
};
