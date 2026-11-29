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
long long divisor = 3;
    volatile unsigned state = 10;
    while (1) {
        switch (state) {
        case 10: state = n < 2 ? 90 : 20; break;
        case 20: state = n == 2 ? 80 : 30; break;
        case 30: state = n % 2 == 0 ? 90 : 40; break;
        case 40: state = divisor <= n / divisor ? 50 : 80; break;
        case 50: state = n % divisor == 0 ? 90 : 60; break;
        case 60: divisor += 2; state = 40; break;
        case 80: return 1;
        case 90: return 0;
        default: return 0;
        }
    }
}

int main(void) {
    long long n;
    if (!read_number(&n)) {
        fprintf(stderr, "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n");
        return 1;
    }

    if (is_prime(n)) {
        printf("Ket qua: So nguyen to\n");
    } else {
        printf("Ket qua: Khong phai so nguyen to\n");
    }
    return 0;
}
