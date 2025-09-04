'use client';
import { Button } from '@/components/ui/button';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure
} from "@heroui/react";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/utils/supabase/client';
import { getCompanySchemaQueriesSWR } from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import { getItemsQueriesSWR } from '@/supabase/queries/itemsQueriesSWR';

export function ConfirmationModal({
  title,
  description,
  isOpen,
  onOpenChange,
  confirmFunction,
  cancelFunction
}: {
  title: string;
  description: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  confirmFunction: () => void;
  cancelFunction?: () => void;
}) {
  //   const supabase = createClient();
  //   const pathname = usePathname();
  //   const companyID = pathname.split('/')[2];
  //   const { companySchemaData, refreshCompanySchema, loading } =
  //     getCompanySchemaQueriesSWR(companyID);

  //   const {
  //     itemsData,
  //     refreshItems,
  //     loading: itemsLoading
  //   } = getItemsQueriesSWR(companySchemaData?.company_schema);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={'center'}
      scrollBehavior={'inside'}
      classNames={{ closeButton: 'bg-gray-200', body: 'p-0', footer: 'p-0' }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col">{title}</ModalHeader>
            <ModalBody className="px-6 py-4">
              <div>{description}</div>
            </ModalBody>
            <ModalFooter className="m-4">
              <div className="flex flex-row gap-2">
                <Button
                  type="submit"
                  onClick={() => {
                    confirmFunction();
                    onOpenChange(false);
                  }}
                  className="font-bold"
                >
                  Confirm
                </Button>
                {cancelFunction && (
                  <Button
                    type="submit"
                    variant="secondary"
                    onClick={cancelFunction}
                    className="font-bold"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
