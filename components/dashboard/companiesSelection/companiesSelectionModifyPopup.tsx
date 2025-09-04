'use client';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
  Chip,
  Select,
  SelectItem
} from '@heroui/react';
import { createClient } from '@/utils/supabase/client';
import {
  getCompanySchemaQueriesSWR,
  getUserCompaniesQueriesSWR
} from '@/supabase/queries/companiesQueriesSWR';
import { usePathname, useRouter } from 'next/navigation';
import moment from 'moment';
import {
  Boxes,
  CalendarFold,
  Currency,
  Loader2,
  TicketCheck,
  TicketPercent
} from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import {
  getPaymentMethodsQueriesSWR,
  getPaymentOptionByIdQueriesSWR,
  getPaymentOptionsQueriesSWR,
  getPaymentOptionsQueriesSWR_InfiniteScroll
} from '@/supabase/queries/paymentOptionsQueriesSWR';
import { getUser } from '@/utils/supabase/queries';
import { toast } from '@/hooks/use-toast';

export function CompaniesSelectionModifyPopup({
  mode = 'add',
  itemId,
  isOpen,
  onOpenChange,
  userProps
}: {
  mode?: 'add' | 'edit';
  itemId?: any;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  userProps: any;
}) {
  const supabase = createClient();
  const pathname = usePathname();
  const companyID = pathname.split('/')[2];

  const [userId, setUserId] = useState<string>('');
  useEffect(() => {
    const fetchUser = async () => {
      const user = await getUser(supabase);
      setUserId(user?.id || '');
    };
    fetchUser();
  }, [supabase]);

  // const { companySchemaData, refreshCompanySchema, loading } =
  //   getCompanySchemaQueriesSWR(companyID);

  const { userCompanyData, refreshUserCompany, error, loading } =
    getUserCompaniesQueriesSWR(userProps?.user?.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [alias, setAlias] = useState('');
  const [location, setLocation] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [companyId, setCompanyId] = useState('');

  const handleCreateCompany = async () => {
    let schemaSuffix = alias;
    setIsLoading(true);
    try {
      const { data, error: createSchemaError } = await supabase.rpc(
        'create_company_schema',
        {
          schema_suffix: schemaSuffix
        }
      );

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (createSchemaError)
        throw 'createSchemaError ' + JSON.stringify(createSchemaError);

      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .insert([
          {
            title: title,
            description: description,
            company_sign: alias,
            company_schema: 'company_' + alias,
            location: location,
            currency: selectedCurrency || 'SGD',
          }
        ])
        .select();

      setCompanyId(companyData[0]?.id);
      // alert('companyData' + companyData[0]?.id);

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (companyError && companyError !== null) {
        const { data, error: sqlError } = await supabase.rpc('execute_sql', {
          sql: `DROP SCHEMA IF EXISTS company_${alias} CASCADE;`
        });

        const code = companyError.code;
        const message = companyError.message;
        if (code === '23505' || message?.includes('duplicate key value')) {
          alert('Same company name exists, try using a different name');
        } else {
          alert('Something went wrong creating the company');
          console.error('Company creation error:', companyError);
        }

        throw 'companyError' + JSON.stringify(companyError);
      }
      // setCompanyId(companyData[0]?.id);

      // alert ('companyId' + companyData[0]?.id);
      // alert ('userId' + userId);
      const { error: userCompanyError } = await supabase
        .from('user_companies')
        .insert([
          {
            user_id: userId,
            company_schema: 'company_' + alias,
            company_id: companyData[0]?.id,
            join_approval: 'Approved'
          }
        ]);

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (userCompanyError) {
        const { error: deleteCompanyError } = await supabase
          .from('companies')
          .delete()
          .eq('id', companyId);

        const { data, error: sqlError } = await supabase.rpc('execute_sql', {
          sql: `DROP SCHEMA IF EXISTS company_${alias} CASCADE;`
        });

        throw 'userCompanyError' + JSON.stringify(userCompanyError);
      }

      toast({
        title: 'Company created successfully!'
      });
      refreshUserCompany();

      onOpenChange(false);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      alert('Error creating schema:' + JSON.stringify(error));
      toast({
        title: 'Error creating schema:' + JSON.stringify(error)
      });
      const { error: deleteUserCompanyError } = await supabase
        .from('user_companies')
        .delete()
        .eq('user_id', userId);

      const { error: deleteCompanyError } = await supabase
        .from('companies')
        .delete()
        .eq('id', companyId);

      const { data, error: sqlError } = await supabase.rpc('execute_sql', {
        sql: `DROP SCHEMA IF EXISTS company_${alias} CASCADE;`
      });
      refreshUserCompany();
    } finally {
      setIsLoading(false);
      refreshUserCompany();
    }
  };
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      placement={'center'}
      scrollBehavior={'inside'}
      size={'2xl'}
      classNames={{
        closeButton: 'bg-gray-200',
        body: 'p-0',
        footer: 'p-0',
        wrapper: 'z-50'
      }}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalBody>
              <div className="p-4 pt-4 flex flex-col">
                <div className="px-4 font-bold">
                  {mode === 'add' ? 'Add ' : 'Edit '} Company
                </div>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Company Name
                    </Label>
                    <Input
                      className="col-span-3"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Company Alias (*No spacing)
                    </Label>
                    <Input
                      className="col-span-3"
                      value={alias}
                      onChange={(e) => {
                        const input = e.target.value;
                        const sanitized = input.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
                        setAlias(sanitized);
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Descriptions
                    </Label>
                    <Input
                      className="col-span-3"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                      Location
                    </Label>
                    <Input
                      className="col-span-3"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>

                  {/* <hr className="text-gray-400 my-2 dark:text-neutral-500"></hr> */}
                </div>
              </div>
            </ModalBody>
            <ModalFooter className="mx-4">
              {/* {mode === 'edit' && (
                <Button
                  type="submit"
                  onClick={() => handleDelete(itemId)}
                  className="font-bold my-4 bg-red-500"
                >
                  Delete
                </Button>
              )} */}
              {!isLoading ? (
                <Button
                  type="submit"
                  onClick={mode === 'add' ? handleCreateCompany : () => null}
                  className="font-bold my-4"
                >
                  {mode === 'add' ? 'Add' : 'Edit'}
                </Button>
              ) : (
                <Button disabled className="font-bold my-4">
                  <Loader2 className="animate-spin" />
                  Please wait
                </Button>
              )}
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
}
