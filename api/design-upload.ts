import {handleDesignUpload} from '../server/design-upload.ts';
export const POST=(request:Request)=>handleDesignUpload(request);
export default {fetch:POST};
