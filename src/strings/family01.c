/*
 * Mã nhóm mẫu: family01
 * Người phụ trách: Bách
 * Chức năng: Kiểm tra số nguyên tố.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family01.md
 */
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <ctype.h>
#include <string.h>

static const unsigned char encoded_0[] = {226,213,213,200,213,157,135,228,198,201,135,201,207,198,215,135,202,200,211,135,212,200,135,201,192,210,222,194,201,135,211,213,200,201,192,135,204,207,200,198,201,192,135,151,135,195,194,201,135,150,151,151,151,151,151,151,151,151,151,173,167};
static const unsigned char encoded_1[] = {236,194,211,135,214,210,198,157,135,244,200,135,201,192,210,222,194,201,135,211,200,173,167};
static const unsigned char encoded_2[] = {236,194,211,135,214,210,198,157,135,236,207,200,201,192,135,215,207,198,206,135,212,200,135,201,192,210,222,194,201,135,211,200,173,167};
static const unsigned char *encoded_table[] = {encoded_0,encoded_1,encoded_2};
static const unsigned long encoded_sizes[] = {61,23,34};
static char decoded_table[3][61];
static int decoded_ready[3];
static const char *lab_string(unsigned index) {
    if (!decoded_ready[index]) {
        for (unsigned long i = 0; i < encoded_sizes[index]; i++) {
            decoded_table[index][i] = (char)(encoded_table[index][i] ^ 167);
        }
        decoded_ready[index] = 1;
    }
    return decoded_table[index];
}


#define MAX_VALUE 1000000000LL
#define INPUT_SIZE 128

/* Đọc một số nguyên thập phân từ dòng nhập đầu tiên. */
static int read_number(long long *result) {
    char line[INPUT_SIZE];
    char *end;
    long long value;

    if (fgets(line, sizeof(line), stdin) == NULL) {
        return 0;
    }

    /* Từ chối dòng quá dài để tránh chấp nhận nhầm phần đầu bị cắt. */
    if (strchr(line, '\n') == NULL) {
        int next = getchar();
        if (next != EOF) {
            return 0;
        }
    }

    errno = 0;
    value = strtoll(line, &end, 10);
    if (end == line || errno == ERANGE) {
        return 0;
    }

    while (isspace((unsigned char)*end)) {
        end++;
    }
    if (*end != '\0' || value < 0 || value > MAX_VALUE) {
        return 0;
    }

    *result = value;
    return 1;
}

/* Thử các ước đến căn bậc hai của n; dùng phép chia để tránh tràn khi nhân hai ước. */
int is_prime(long long n) {
    if (n < 2) {
        return 0;
    }
    if (n == 2) {
        return 1;
    }
    if (n % 2 == 0) {
        return 0;
    }

    for (long long divisor = 3; divisor <= n / divisor; divisor += 2) {
        if (n % divisor == 0) {
            return 0;
        }
    }
    return 1;
}

int main(void) {
    long long n;
    if (!read_number(&n)) {
        fprintf(stderr, lab_string(0));
        return 1;
    }

    if (is_prime(n)) {
        printf(lab_string(1));
    } else {
        printf(lab_string(2));
    }
    return 0;
}
