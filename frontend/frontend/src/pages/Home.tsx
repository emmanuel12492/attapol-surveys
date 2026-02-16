import { Box, Heading, Text, Button, VStack } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../App';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <Box textAlign="center" py={10}>
      <VStack spacing={6}>
        <Heading as="h1" size="2xl">
          Welcome to Survey App
        </Heading>
        
        <Text fontSize="xl">
          Earn points by participating in surveys and share your valuable feedback!
        </Text>

        {!isAuthenticated ? (
          <Box>
            <Button
              as={RouterLink}
              to="/register"
              colorScheme="blue"
              size="lg"
              mr={4}
            >
              Get Started
            </Button>
            <Button
              as={RouterLink}
              to="/login"
              colorScheme="gray"
              size="lg"
            >
              Login
            </Button>
          </Box>
        ) : (
          <Button
            as={RouterLink}
            to="/surveys"
            colorScheme="blue"
            size="lg"
          >
            View Available Surveys
          </Button>
        )}
      </VStack>
    </Box>
  );
}