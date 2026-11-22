import httpRequest from '@/utils/httpRequest';
import { TApiResponse, TCategory, TSkill, TTestDetail, TTestSummary } from '@/type/test';

export type TGetTestsParams = {
  page?: number;
  limit?: number; // the backend caps this at 50
  skill?: TSkill;
  category?: TCategory;
};

// Both calls work without a token. When the access token is sent, every test also carries `progress`.
const testService = {
  // GET /test?page=&limit=&skill=&category=   (undefined params are not sent)
  getTests: (params?: TGetTestsParams) =>
    httpRequest.get<any, TApiResponse<TTestSummary[]>>('/test', { params }),
  // GET /test/:testId
  getTestById: (id: string | number) => httpRequest.get<any, TApiResponse<TTestDetail>>(`/test/${id}`),
};

export { testService };
export default testService;
