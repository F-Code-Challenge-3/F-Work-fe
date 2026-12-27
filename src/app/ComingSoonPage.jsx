import { PageMessage } from "../shared/components/PageMessage";

export function ComingSoonPage({ uc, title }) {
  return (
    <PageMessage title={title}>
      Màn hình này chưa được làm. Xem {uc} trong F-Work-document.
    </PageMessage>
  );
}
