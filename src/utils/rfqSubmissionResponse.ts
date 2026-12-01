export interface SuccessfulRfqSubmission {
  success: true;
  rfq_id?: string;
}

export function parseSuccessfulRfqSubmission(response: unknown): SuccessfulRfqSubmission {
  if (!response || typeof response !== 'object' || Array.isArray(response)) {
    throw new Error('Phản hồi máy chủ không phải đối tượng JSON hợp lệ.');
  }

  const body = response as Record<string, unknown>;
  if (body.success !== true) {
    const message = typeof body.message === 'string' && body.message.trim()
      ? body.message.trim()
      : 'Máy chủ không xác nhận tiếp nhận yêu cầu báo giá.';
    throw new Error(message);
  }

  const reference = typeof body.rfq_id === 'string' ? body.rfq_id.trim() : '';
  return {
    success: true,
    rfq_id: reference || undefined
  };
}
