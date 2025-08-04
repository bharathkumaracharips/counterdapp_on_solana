use borsh::{BorshDeserialize, BorshSerialize};
use solana_program::{
    account_info::{next_account_info, AccountInfo},
    entrypoint,
    entrypoint::ProgramResult,
    msg,
    program_error::ProgramError,
    pubkey::Pubkey,
    rent::Rent,
    system_instruction,
    system_program,
    sysvar::Sysvar,
    program::invoke,
};

// Program entrypoint
entrypoint!(process_instruction);

// Counter account data structure
#[derive(BorshSerialize, BorshDeserialize, Debug)]
pub struct CounterAccount {
    pub count: u64,
}

// Instruction enum
#[derive(BorshSerialize, BorshDeserialize, Debug)]
pub enum CounterInstruction {
    /// Initialize a new counter account
    Initialize,
    /// Increment the counter
    Increment,
    /// Decrement the counter
    Decrement,
}

// Program instruction processor
pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    let instruction = CounterInstruction::try_from_slice(instruction_data)
        .map_err(|_| ProgramError::InvalidInstructionData)?;

    match instruction {
        CounterInstruction::Initialize => {
            msg!("Instruction: Initialize");
            initialize_counter(program_id, accounts)
        }
        CounterInstruction::Increment => {
            msg!("Instruction: Increment");
            increment_counter(accounts)
        }
        CounterInstruction::Decrement => {
            msg!("Instruction: Decrement");
            decrement_counter(accounts)
        }
    }
}

fn initialize_counter(program_id: &Pubkey, accounts: &[AccountInfo]) -> ProgramResult {
    let account_info_iter = &mut accounts.iter();
    let counter_account = next_account_info(account_info_iter)?;
    let user = next_account_info(account_info_iter)?;
    let system_program = next_account_info(account_info_iter)?;

    // Verify the system program
    if system_program.key != &system_program::id() {
        return Err(ProgramError::IncorrectProgramId);
    }

    // Verify the user is a signer
    if !user.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }

    // Calculate space needed for the counter account
    let space = std::mem::size_of::<CounterAccount>();
    let rent = Rent::get()?;
    let lamports = rent.minimum_balance(space);

    // Create the counter account
    invoke(
        &system_instruction::create_account(
            user.key,
            counter_account.key,
            lamports,
            space as u64,
            program_id,
        ),
        &[user.clone(), counter_account.clone(), system_program.clone()],
    )?;

    // Initialize the counter data
    let counter_data = CounterAccount { count: 0 };
    counter_data.serialize(&mut &mut counter_account.data.borrow_mut()[..])?;

    msg!("Counter initialized with count: {}", counter_data.count);
    Ok(())
}

fn increment_counter(accounts: &[AccountInfo]) -> ProgramResult {
    let account_info_iter = &mut accounts.iter();
    let counter_account = next_account_info(account_info_iter)?;

    msg!("Incrementing counter for account: {}", counter_account.key);
    msg!("Account owner: {}", counter_account.owner);
    msg!("Account data length: {}", counter_account.data.borrow().len());

    // Deserialize the counter data
    let mut counter_data = CounterAccount::try_from_slice(&counter_account.data.borrow())?;
    msg!("Current counter value: {}", counter_data.count);
    
    // Increment the counter
    counter_data.count = counter_data.count.checked_add(1).ok_or(ProgramError::ArithmeticOverflow)?;
    
    // Serialize the updated data back
    counter_data.serialize(&mut &mut counter_account.data.borrow_mut()[..])?;

    msg!("Counter incremented to: {}", counter_data.count);
    Ok(())
}

fn decrement_counter(accounts: &[AccountInfo]) -> ProgramResult {
    let account_info_iter = &mut accounts.iter();
    let counter_account = next_account_info(account_info_iter)?;

    msg!("Decrementing counter for account: {}", counter_account.key);
    msg!("Account owner: {}", counter_account.owner);

    // Deserialize the counter data
    let mut counter_data = CounterAccount::try_from_slice(&counter_account.data.borrow())?;
    msg!("Current counter value: {}", counter_data.count);
    
    // Decrement the counter (prevent underflow)
    if counter_data.count > 0 {
        counter_data.count -= 1;
    }
    
    // Serialize the updated data back
    counter_data.serialize(&mut &mut counter_account.data.borrow_mut()[..])?;

    msg!("Counter decremented to: {}", counter_data.count);
    Ok(())
}