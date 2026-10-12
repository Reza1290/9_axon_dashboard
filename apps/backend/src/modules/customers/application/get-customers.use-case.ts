import { ICustomerRepository, CustomerFilter } from "../domain/customer.repository";
import { UserContext } from "../../sales/domain/sales.repository";
import { CustomerListResponseDTO, mapCustomerToRoleDTO } from "./customer.dto";

export class GetCustomersUseCase {
  constructor(private readonly customerRepository: ICustomerRepository) {}

  public async execute(user: UserContext, filter: CustomerFilter): Promise<CustomerListResponseDTO> {
    const page = filter.page && filter.page > 0 ? filter.page : 1;
    const limit = filter.limit && filter.limit > 0 && filter.limit <= 100 ? filter.limit : 20;

    const { items, total } = await this.customerRepository.getCustomers(user, {
      ...filter,
      page,
      limit,
    });

    const mappedItems = items.map((customer) => mapCustomerToRoleDTO(customer, user.role));

    return {
      items: mappedItems,
      total,
      page,
      limit,
    };
  }
}
