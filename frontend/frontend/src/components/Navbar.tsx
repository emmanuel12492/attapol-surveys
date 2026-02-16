import {
  Box,
  Flex,
  Button,
  Stack,
  Heading,
  Link as ChakraLink
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../App';

export default function Navbar() {
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <Box bg="gray.100" px={4}>
      <Flex h={16} alignItems="center" justifyContent="space-between">
        <Heading size="md" as={RouterLink} to="/">
          Survey App
        </Heading>

        <Flex alignItems="center">
          <Stack direction="row" spacing={4}>
            <ChakraLink as={RouterLink} to="/">
              Home
            </ChakraLink>
            
            {isAuthenticated ? (
              <>
                <ChakraLink as={RouterLink} to="/surveys">
                  Available Surveys
                </ChakraLink>
                <ChakraLink as={RouterLink} to="/dashboard">
                  Dashboard
                </ChakraLink>
                <Button
                  variant="ghost"
                  onClick={logout}
                >
                  Logout
                </Button>
                <Box>Points: {user?.points || 0}</Box>
              </>
            ) : (
              <>
                <ChakraLink as={RouterLink} to="/login">
                  Login
                </ChakraLink>
                <ChakraLink as={RouterLink} to="/register">
                  Register
                </ChakraLink>
              </>
            )}
          </Stack>
        </Flex>
      </Flex>
    </Box>
  );
}